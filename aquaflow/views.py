from decimal import Decimal

from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Customer, Product, RawMaterial, Invoice, InvoiceLine, Payment, Production, StockMovement, ReturnEntry
from .serializers import (
    CustomerSerializer,
    ProductSerializer,
    RawMaterialSerializer,
    InvoiceSerializer,
    PaymentSerializer,
    ProductionSerializer,
    StockMovementSerializer,
    ReturnEntrySerializer,
)


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all().order_by("-created_at")
    serializer_class = CustomerSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer


class RawMaterialViewSet(viewsets.ModelViewSet):
    queryset = RawMaterial.objects.all().order_by("-created_at")
    serializer_class = RawMaterialSerializer


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all().order_by("-date", "-created_at")
    serializer_class = InvoiceSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        lines_data = data.pop("lines", [])
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        invoice = serializer.save()

        for line_data in lines_data:
            product_id = line_data.get("product")
            if not product_id:
                continue
            InvoiceLine.objects.create(
                invoice=invoice,
                product_id=product_id,
                qty=line_data.get("qty", 1),
                rate=line_data.get("rate", 0),
                unit=line_data.get("unit", "Carton"),
            )

        if not data.get("total") and lines_data:
            total = sum(Decimal(str(line.get("qty", 0))) * Decimal(str(line.get("rate", 0))) for line in lines_data)
            invoice.total = total
            invoice.save(update_fields=["total"])

        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(invoice).data, status=status.HTTP_201_CREATED, headers=headers)


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all().order_by("-date", "-created_at")
    serializer_class = PaymentSerializer


class ProductionViewSet(viewsets.ModelViewSet):
    queryset = Production.objects.all().order_by("-date", "-created_at")
    serializer_class = ProductionSerializer


class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.all().order_by("-date", "-created_at")
    serializer_class = StockMovementSerializer


class ReturnEntryViewSet(viewsets.ModelViewSet):
    queryset = ReturnEntry.objects.all().order_by("-date", "-created_at")
    serializer_class = ReturnEntrySerializer


class StockSummaryView(APIView):
    def get(self, request):
        products = Product.objects.all().order_by("name")
        raw_materials = RawMaterial.objects.all().order_by("name")

        stock_items = [
            {
                "id": str(product.id),
                "label": product.name,
                "qty": float(product.stock),
                "unit": product.unit,
                "capacity": 1000,
            }
            for product in products
        ]
        raw_material_stock = [
            {
                "id": str(material.id),
                "label": material.name,
                "qty": float(material.stock),
                "unit": material.unit,
                "capacity": 10000,
            }
            for material in raw_materials
        ]

        return Response({"stockItems": stock_items, "rawMaterialStock": raw_material_stock}, status=status.HTTP_200_OK)
