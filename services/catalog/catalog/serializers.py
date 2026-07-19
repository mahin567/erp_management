from rest_framework import serializers
from .models import Customer, Product, RawMaterial


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "code", "name", "territory", "phone", "address", "created_at"]


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "unit", "rate", "stock", "is_active", "created_at", "updated_at"]


class RawMaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = RawMaterial
        fields = ["id", "name", "unit", "stock", "created_at"]
