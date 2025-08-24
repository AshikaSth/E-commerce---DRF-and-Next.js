import re
from unittest.mock import Base
from rest_framework import permissions
from rest_framework.permissions import BasePermission, SAFE_METHODS
#anyone can read only admin can modify
class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'admin'


class IsOrderAccessible(BasePermission):
    message = "Permission denied."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        
        if request.method == 'POST' and user.role == 'admin':
            return False
        return True
    

    
    def has_object_permission(self, request, view, obj):
        user = request.user

        # SAFE_METHODS
        if request.method in SAFE_METHODS:
            return user.role == 'admin' or obj.user == user
            
        # Admins can PATCH/PUT
        if user.role == 'admin':
            return request.method in ['PATCH', 'PUT']
                 
            
        # Customers can PUT/PATCH/DELETE only their own 'pending' orders 
        if obj.user == user and obj.status=='pending':
            return request.method in ['PATCH', 'PUT', "DELETE"]
            
        return False
            
        
