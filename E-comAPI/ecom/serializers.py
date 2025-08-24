from rest_framework.serializers import ModelSerializer
from .models import *
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.db import transaction

class UserSerializer(ModelSerializer):

    class Meta:
        model= User
        fields= ['id','email', 'username', 'role']


class RegisterUserSerializer(ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'password']       
        extra_kwargs = {'password': {'write_only': True}}       
    def create(self, validated_data):
        user= User.objects.create_user(**validated_data)
        return user
        
class LoginUserSerializer(serializers.Serializer):
    email = serializers.EmailField(required = True)
    password= serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Incorrect credentials!")





# class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
#     @classmethod
#     def get_token(cls, user):
#         token = super().get_token(user)
#         token['name'] = user.name
#         token['email'] = user.email
#         token['role'] = user.role
#         return token


class CategorySerializer(ModelSerializer):
    class Meta:
        model = Category
        fields= ['id', 'name']

class ProductSerializer(ModelSerializer):
    category = serializers.SlugRelatedField( 
        slug_field='id',
        queryset=Category.objects.all(),
        required=True
    )
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model=Product
        fields=['id', 'name', 'price', 'status', 'category', 'category_name', 'url', 'stock_quantity'] 


class OrderItemSerializer(ModelSerializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    product_detail = ProductSerializer(read_only=True, source='product')
    price_at_order = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)


    class Meta:
        model = OrderItem
        fields = ['product', 'quantity', 'product_detail', 'price_at_order']
        read_only_fields=['product_detail', 'price_at_order']

  



class OrderSerializer(ModelSerializer):
    #these are the items sent as a dictionary from the client
    items = OrderItemSerializer(many=True, write_only=True)
    #these are the items that are created
    order_items = OrderItemSerializer(many=True, read_only=True, source='orderitem_set')
    user = UserSerializer(read_only=True)

    def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            if self.instance is None:
                self.fields['status'].read_only=True
            else:
                self.fields['status'].read_only=False

    class Meta:
        model = Order
        fields = ['id','user', 'status', 'created_at', 'items', 'order_items']
        read_only_fields = ['id','user', 'created_at' ]

        

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        validated_data['status'] ='pending'
        validated_data['user'] = self.context['request'].user

        order = Order.objects.create(**validated_data)

        if not items_data:
           raise serializers.ValidationError({"items": "At least one item is required for an order."})
        
        for item_data in items_data:
            product = item_data['product']
            quantity = item_data['quantity']

            if product.status != 'active':
                raise serializers.ValidationError(f"Product '{product.name}' is not active")
            
            if product.stock_quantity < quantity :
                raise serializers.ValidationError(
                    {"detail" : f"Not enough stock for '{product.name}'. Availabl: {product.stock_quantity}, Ordered:{quantity}"}
                )
            
            product.stock_quantity -= quantity
            product.save

            OrderItem.objects.create(
                order = order,
                product=product,
                quantity=quantity,
                price_at_order=product.price
            )

        return order

    def update(self, instance, validated_data):
        user = self.context['request'].user 
        new_status = validated_data.get('status', instance.status) 

        if new_status != instance.status: 
            if user.role == 'admin':   
                instance.status = new_status
            elif user == instance.user:
                if instance.status == 'pending' and new_status == 'cancelled':
                    with transaction.atomic():
                        for item in instance.orderitem_set.all():
                            if item.product:
                                item.product.stock_quantity += item.quantity
                                item.product.save()
                elif instance.status == 'pending' and new_status == 'confirmed':
                    instance.status=new_status

                else:
                    raise serializers.ValidationError(
                        f"As order owner, you can only change status from 'pending' to 'cancelled' or 'pending' to 'confirmed'. "
                        f"Current status: {instance.status} , Requested: {new_status}"
                    )
            else:
                raise serializers.ValidationError("You do not have permission to change this order's status.")

            instance.save(update_fields=['status']) 

        return instance
                    

            