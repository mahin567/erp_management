from decimal import Decimal

from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from . import catalog_client
from .models import Production, RawMaterialReceipt, StockMovement, ReturnEntry
from .serializers import (
    ProductionSerializer,
    RawMaterialReceiptSerializer,
    StockMovementSerializer,
    ReturnEntrySerializer,
)


class ProductionViewSet(viewsets.ModelViewSet):
    queryset = Production.objects.all().order_by("-date", "-created_at")
    serializer_class = ProductionSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_id = serializer.validated_data["product_id"]

        # Cross-service call: look up the product's name from Catalog
        # rather than joining across databases.
        try:
            product = catalog_client.get_product(product_id)
        except Exception:
            return Response({"detail": "Could not reach Catalog service to resolve product."}, status=status.HTTP_502_BAD_GATEWAY)

        production = serializer.save(product_name=product["name"])
        qty = Decimal(str(production.qty))
        product_name_lower = product["name"].lower()

        if "gallon" in product_name_lower or "jar" in product_name_lower or "bosta" in product_name_lower:
            raw_material_name, raw_unit, qty_per_unit = "Empty Bosta (raw)", "bosta", Decimal("1")
        else:
            raw_material_name, raw_unit, qty_per_unit = "Empty bottles (raw)", "bottles", Decimal("24")

        deduction = qty * qty_per_unit

        # Best-effort side effects against other services: if Catalog is
        # briefly unreachable we still keep the production record local
        # rather than failing the whole request.
        try:
            raw_material = catalog_client.get_or_create_raw_material(raw_material_name, raw_unit)
            catalog_client.adjust_raw_material_stock(raw_material["id"], -deduction)
            catalog_client.adjust_product_stock(product_id, qty)
        except Exception:
            pass

        StockMovement.objects.create(
            date=production.date,
            product=product["name"],
            movement_type="Production",
            tone="success",
            change=f"+{qty}",
            ref=f"PROD-{production.id}",
            balance="",
        )

        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(production).data, status=status.HTTP_201_CREATED, headers=headers)


class RawMaterialReceiptViewSet(viewsets.ModelViewSet):
    queryset = RawMaterialReceipt.objects.all().order_by("-date", "-created_at")
    serializer_class = RawMaterialReceiptSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        receipt = serializer.save()

        try:
            raw_material = catalog_client.get_or_create_raw_material(receipt.material, receipt.unit)
            updated = catalog_client.adjust_raw_material_stock(raw_material["id"], Decimal(str(receipt.qty)))
            receipt.raw_material_id = raw_material["id"]
            receipt.save(update_fields=["raw_material_id"])
            balance = updated.get("stock")
        except Exception:
            balance = None

        StockMovement.objects.create(
            date=receipt.date,
            product=receipt.material,
            movement_type="Raw material receipt",
            tone="success",
            change=f"+{receipt.qty} {receipt.unit}",
            ref=f"RM-{receipt.id}",
            balance=str(balance) if balance is not None else "",
        )

        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(receipt).data, status=status.HTTP_201_CREATED, headers=headers)


class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.all().order_by("-date", "-created_at")
    serializer_class = StockMovementSerializer


class ReturnEntryViewSet(viewsets.ModelViewSet):
    queryset = ReturnEntry.objects.all().order_by("-date", "-created_at")
    serializer_class = ReturnEntrySerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_id = serializer.validated_data.get("product_id")
        product_name = ""
        if product_id:
            try:
                product = catalog_client.get_product(product_id)
                product_name = product["name"]
                catalog_client.adjust_product_stock(product_id, Decimal(str(serializer.validated_data.get("qty", 0))))
            except Exception:
                pass
        ret = serializer.save(product_name=product_name)
        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(ret).data, status=status.HTTP_201_CREATED, headers=headers)


class StockSummaryView(APIView):
    """
    Aggregates live stock levels from the Catalog service (source of
    truth for quantities) into the dashboard-friendly shape the
    frontend expects. This is the "read" side of the inventory
    boundary — Inventory doesn't store quantities itself, it reports on them.
    """

    def get(self, request):
        try:
            products = catalog_client.list_products()
            raw_materials = catalog_client.list_raw_materials()
        except Exception:
            return Response({"stockItems": [], "rawMaterialStock": []})

        stock_items = [
            {"id": str(p["id"]), "label": p["name"], "qty": float(p["stock"]), "unit": p["unit"], "capacity": 1000}
            for p in products
        ]
        raw_material_stock = [
            {"id": str(m["id"]), "label": m["name"], "qty": float(m["stock"]), "unit": m["unit"], "capacity": 10000}
            for m in raw_materials
        ]
        return Response({"stockItems": stock_items, "rawMaterialStock": raw_material_stock})


class HealthView(APIView):
    def get(self, request):
        return Response({"service": "inventory", "status": "ok"})
