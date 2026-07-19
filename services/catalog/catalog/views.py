from decimal import Decimal, InvalidOperation

from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Customer, Product, RawMaterial
from .serializers import CustomerSerializer, ProductSerializer, RawMaterialSerializer


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all().order_by("-created_at")
    serializer_class = CustomerSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("name")
    serializer_class = ProductSerializer


class RawMaterialViewSet(viewsets.ModelViewSet):
    queryset = RawMaterial.objects.all().order_by("name")
    serializer_class = RawMaterialSerializer


class AdjustProductStockView(APIView):
    """
    Internal, service-to-service endpoint used by the Inventory and
    Invoicing services to adjust a product's live stock count without
    them needing direct DB access to the Catalog database.

    POST { "delta": <number> }  -> stock += delta  (use negative delta to deduct)
    """

    def post(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({"detail": "Product not found"}, status=status.HTTP_404_NOT_FOUND)

        try:
            delta = Decimal(str(request.data.get("delta", 0)))
        except InvalidOperation:
            return Response({"detail": "Invalid delta"}, status=status.HTTP_400_BAD_REQUEST)

        product.stock = max(Decimal("0"), product.stock + delta)
        product.save(update_fields=["stock"])
        return Response(ProductSerializer(product).data)


class AdjustRawMaterialStockView(APIView):
    """Same idea as AdjustProductStockView, for raw materials."""

    def post(self, request, pk):
        try:
            material = RawMaterial.objects.get(pk=pk)
        except RawMaterial.DoesNotExist:
            return Response({"detail": "Raw material not found"}, status=status.HTTP_404_NOT_FOUND)

        try:
            delta = Decimal(str(request.data.get("delta", 0)))
        except InvalidOperation:
            return Response({"detail": "Invalid delta"}, status=status.HTTP_400_BAD_REQUEST)

        material.stock = max(Decimal("0"), material.stock + delta)
        material.save(update_fields=["stock"])
        return Response(RawMaterialSerializer(material).data)


class HealthView(APIView):
    def get(self, request):
        return Response({"service": "catalog", "status": "ok"})
