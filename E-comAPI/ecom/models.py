from itertools import product
from django.db import models
from django.contrib.auth.models import AbstractUser
from ecom.managers import UserManager
 
class User(AbstractUser):
    #default email needed to login, or create user
    USERNAME_FIELD = 'email'
    #email is unique
    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=False, default="defaultuser")

    #this should not co ntain username field that;s why overwriting to empty, to not get username
    REQUIRED_FIELDS = ['username']
 
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('customer', 'Customer'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='customer')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False) 
    is_superuser = models.BooleanField(default=False)
    objects = UserManager()

    def __str__(self):
        return f"Email={self.email} Role=({self.role})"

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class Product(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]
    name = models.CharField(max_length=200, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)  
    category = models.ForeignKey(Category, on_delete=models.PROTECT)  
    url = models.URLField() 
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    stock_quantity = models.IntegerField(default=0)  

    def __str__(self):
        return f"Product Name={self.name} : Status={self.status}"


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ] 
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    def __str__(self):
        return f"Order #{self.id} by Email={self.user.email}"
    
class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE) 
    product = models.ForeignKey(Product, on_delete=models.PROTECT, null=True, blank=True) 
    quantity = models.PositiveIntegerField(default=1)
    price_at_order = models.DecimalField(max_digits=10, decimal_places=2)
    class Meta:
        unique_together = ('order', 'product') 
    def __str__(self):

        return f"{self.product.name} X {self.quantity}@ ${self.price_at_order} -Ordered by{self.order.user.email}"

        

