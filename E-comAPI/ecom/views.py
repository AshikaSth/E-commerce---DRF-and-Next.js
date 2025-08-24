from rest_framework import viewsets
from rest_framework.generics import RetrieveUpdateAPIView, CreateAPIView
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import *
from .models import *
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from .permissions import *
from rest_framework.exceptions import PermissionDenied
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from .filters import *
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, ExpiredTokenError
from django.conf import settings
class UserInfoView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

   

class UserRegistrationView(CreateAPIView):
    serializer_class = RegisterUserSerializer
    permission_classes = [AllowAny]

class LoginView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        serializer = LoginUserSerializer(data = request.data)
        #generate tokens

        if serializer.is_valid():
            user=serializer.validated_data
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            

            response = Response({
                "message": "Login successful",
                "user": UserSerializer(user).data,
                "access": access_token,  
                "refresh": str(refresh),
            }, status= status.HTTP_200_OK)

            

            response.set_cookie(key ="access_token", value = access_token, httponly=True, secure=False, samesite="Lax", path="/")

            response.set_cookie(key="refresh_token", value=str(refresh), httponly=True, secure=False, samesite="Lax", path="/")

            return response
        return Response(
            {"error": "Invalid credentials", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )

class LogoutView(APIView):
    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if refresh_token:
            try:
                refresh=RefreshToken(refresh_token)
                refresh.blacklist()
            except Exception as e:
                return Response({"error": f"Error in validating the token: {str(e)}"}, status = status.HTTP_BAD_REQUEST)
        response = Response({"message": "Succesfully logged out!"}, status=status.HTTP_200_OK)
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")

        return response
                
class CookieTokenRefreshView(TokenRefreshView):
    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response({"error": "No refresh token provided."}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            refresh = RefreshToken(refresh_token)
            new_access_token = str(refresh.access_token)
            
            response = Response({"access": new_access_token}, status=status.HTTP_200_OK)
            response.set_cookie(key="access_token", value=new_access_token, httponly=True, secure=False, samesite="Lax", path="/")
            return response

        except ExpiredTokenError:
            return Response({"error": "Refresh token expired. Please login again."}, status=status.HTTP_401_UNAUTHORIZED)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset=Category.objects.all().order_by('id')
    serializer_class=CategorySerializer
    permission_classes =[IsAdminOrReadOnly]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except:
            related_products_count = Product.objects.filter(category=instance).count()
            if related_products_count>0:
                return Response(
                        {"detail": f"Cannot delete category '{instance.name}'. It has {related_products_count} associated products. Please reassign or delete the products first."},
                    status=status.HTTP_409_CONFLICT # Return 409 Conflict
                )
            else:
               
                return Response(
                    {"detail": f"Cannot delete category '{instance.name}'. It is referenced by other objects."},
                    status=status.HTTP_409_CONFLICT
                )
     
           

        


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset=Product.objects.all().order_by('id')
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend]
    filterset_class = FilterProducts

    def get_queryset(self):
        user = self.request.user

        if user.is_authenticated and (user.is_staff or user.is_superuser):
            return Product.objects.all().order_by('id') 
        return Product.objects.filter(status='active')

   
    @action(detail=True, methods=['post'], url_path='set-status')
    def change_status(self, request, pk=None):
        product=self.get_object()
        if request.user.role != 'admin':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)   
        status_value = request.data.get('status')  
        if status_value not in ['active', 'inactive']:
            return Response({'error': 'Invalid status. Must be "active" or "inactive".'}, status=status.HTTP_400_BAD_REQUEST)

        product.status = status_value
        product.save()

        return Response({'message': f'Status updated to {status_value}'}, status=status.HTTP_200_OK)   


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes=[IsOrderAccessible]

    queryset = Order.objects.all().order_by('-created_at')

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Order.objects.all().order_by('-created_at')
        return Order.objects.filter(user=user)
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

   
                



class TestCookieView(APIView):
    def get(self, request):
        response = Response({"message": "Cookie set test"})
        response.set_cookie("test_cookie", "hello_world", httponly=True, samesite='Lax')
        return response