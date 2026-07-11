from rest_framework import serializers
from .models import Customer, Product, RawMaterial, Invoice, InvoiceLine, Payment, Production, StockMovement, ReturnEntry


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "code", "name", "territory", "phone", "address", "created_at"]


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "unit", "rate", "stock", "created_at"]


class RawMaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = RawMaterial
        fields = ["id", "name", "unit", "stock", "created_at"]


class InvoiceLineSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = InvoiceLine
        fields = ["id", "product", "product_name", "qty", "rate", "unit"]


class InvoiceSerializer(serializers.ModelSerializer):
    customerCode = serializers.CharField(source="customer.code", read_only=True)
    customerName = serializers.CharField(source="customer.name", read_only=True)
    territory = serializers.CharField(source="customer.territory", read_only=True)
    invoiceNumber = serializers.CharField(source="invoice_number", required=False, allow_blank=True)
    discountType = serializers.CharField(source="discount_type", required=False, allow_blank=True)
    lines = InvoiceLineSerializer(many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = ["id", "customer", "customerCode", "customerName", "territory", "invoiceNumber", "date", "discountType", "total", "status", "lines", "created_at"]


class PaymentSerializer(serializers.ModelSerializer):
    customerCode = serializers.CharField(source="customer.code", read_only=True)
    customerName = serializers.CharField(source="customer.name", read_only=True)
    territory = serializers.CharField(source="customer.territory", read_only=True)

    class Meta:
        model = Payment
        fields = ["id", "customer", "customerCode", "customerName", "territory", "date", "amount", "method", "note", "created_at"]


class ProductionSerializer(serializers.ModelSerializer):
    productName = serializers.CharField(source="product.name", read_only=True)
    laborCost = serializers.DecimalField(source="labor_cost", max_digits=12, decimal_places=2, required=False, allow_null=True)

    class Meta:
        model = Production
        fields = ["id", "product", "productName", "date", "qty", "unit", "laborCost", "note", "created_at"]


class StockMovementSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="movement_type", read_only=True)

    class Meta:
        model = StockMovement
        fields = ["id", "date", "time", "product", "type", "tone", "change", "ref", "balance", "created_at"]


class ReturnEntrySerializer(serializers.ModelSerializer):
    customerCode = serializers.CharField(source="customer.code", read_only=True)
    customerName = serializers.CharField(source="customer.name", read_only=True)
    productName = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = ReturnEntry
        fields = ["id", "customer", "customerCode", "customerName", "date", "product", "productName", "qty", "unit", "value", "ref", "created_at"]
