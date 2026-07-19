from rest_framework import serializers
from .models import Invoice, InvoiceLine, Payment


class InvoiceLineSerializer(serializers.ModelSerializer):
    product = serializers.IntegerField(source="product_id", write_only=True)
    product_name = serializers.CharField(read_only=True)

    class Meta:
        model = InvoiceLine
        fields = ["id", "product", "product_id", "product_name", "qty", "rate", "unit"]
        read_only_fields = ["product_id"]


class InvoiceSerializer(serializers.ModelSerializer):
    customer = serializers.IntegerField(source="customer_id", write_only=True)
    customerCode = serializers.CharField(source="customer_code", required=False, allow_blank=True)
    customerName = serializers.CharField(source="customer_name", required=False, allow_blank=True)
    invoiceNumber = serializers.CharField(source="invoice_number", required=False, allow_blank=True)
    discountType = serializers.CharField(source="discount_type", required=False, allow_blank=True)
    lines = InvoiceLineSerializer(many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id", "customer", "customer_id", "customerCode", "customerName", "territory",
            "invoiceNumber", "date", "discountType", "total", "status", "lines", "created_at",
        ]
        read_only_fields = ["customer_id"]


class PaymentSerializer(serializers.ModelSerializer):
    customer = serializers.IntegerField(source="customer_id", write_only=True)
    customerCode = serializers.CharField(source="customer_code", required=False, allow_blank=True)
    customerName = serializers.CharField(source="customer_name", required=False, allow_blank=True)

    class Meta:
        model = Payment
        fields = ["id", "customer", "customer_id", "customerCode", "customerName", "date", "amount", "method", "note", "created_at"]
        read_only_fields = ["customer_id"]
