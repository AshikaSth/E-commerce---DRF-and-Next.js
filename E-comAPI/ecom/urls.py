from rest_framework.routers import DefaultRouter
from .views import *
from django.urls import path, include


router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'categories', CategoryViewSet, basename='categories')
router.register(r'orders', OrderViewSet, basename='orders')


urlpatterns = [
    path('', include(router.urls)),  
    path('user-info/', UserInfoView.as_view(), name='user-info'),
    path('register/', UserRegistrationView.as_view(), name='register-user'),
    path('login/', LoginView.as_view(), name='user-login'),
    path('logout/', LogoutView.as_view(), name='user-logout'),
    path('refresh/', CookieTokenRefreshView.as_view(), name='token-refresh'),
    path('test-cookie/', TestCookieView.as_view(), name='test-cookie'),
]