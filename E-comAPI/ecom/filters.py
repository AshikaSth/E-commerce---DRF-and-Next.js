from django_filters import *
from .models import *

class FilterProducts(FilterSet):
    class Meta:
        model = Product
        fields = {
            'category':['exact'], 
            'name':['exact', 'icontains', 'istartswith', 'iendswith'], 
            'price':['gt', 'gte', 'lt', 'lte'],
            'status':['exact'],
            }

