from django.contrib import admin
from .models import *
# Register your models here.

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'role']
    search_fields = ['email', 'role']

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['id', 'user__email']
    ordering = ['-created_at']

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order_id','quantity', 'product_name', 'ordered_by']
    search_fields = ['order_id','product__name', 'order__user__email']

    def product_name(self, obj):
        return obj.product.name

    def ordered_by(self, obj):
        return obj.order.user.email

    product_name.short_description = 'Product'
    ordered_by.short_description = 'Ordered By'

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'id']
    search_fields = ['name', 'id']

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'status', 'stock_quantity']
    list_filter = ['category', 'status']
    search_fields = ['name', 'category__name']
