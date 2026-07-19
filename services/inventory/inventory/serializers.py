from rest_framework import serializers
from .models import Production, RawMaterialReceipt, StockMovement, ReturnEntry


class ProductionSerializer(serializers.ModelSerializer):
    product = serializers.IntegerField(source="product_id", write_only=True)
    productName = serializers.CharField(source="product_name", read_only=True)
    laborCost = serializers.DecimalField(source="labor_cost", max_digits=12, decimal_places=2, required=False)

    class Meta:
        model = Production
        fields = ["id", "product", "product_id", "productName", "date", "qty", "unit", "laborCost", "note", "created_at"]
        read_only_fields = ["product_id"]


class RawMaterialReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = RawMaterialReceipt
        fields = ["id", "raw_material_id", "material", "date", "qty", "unit", "supplier", "cost", "created_at"]


class StockMovementSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="movement_type", required=False)

    class Meta:
        model = StockMovement
        fields = ["id", "date", "time", "product", "type", "tone", "change", "ref", "balance", "created_at"]


class ReturnEntrySerializer(serializers.ModelSerializer):
    customer = serializers.IntegerField(source="customer_id", write_only=True, required=False)
    product = serializers.IntegerField(source="product_id", write_only=True, required=False)
    customerCode = serializers.CharField(source="customer_code", required=False)
    customerName = serializers.CharField(source="customer_name", required=False)
    productName = serializers.CharField(source="product_name", read_only=True)

    class Meta:
        model = ReturnEntry
        fields = ["id", "customer", "customerCode", "customerName", "date", "product", "productName", "qty", "unit", "value", "ref", "created_at"]
