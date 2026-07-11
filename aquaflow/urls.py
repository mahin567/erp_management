from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CustomerViewSet,
    ProductViewSet,
    RawMaterialViewSet,
    InvoiceViewSet,
    PaymentViewSet,
    ProductionViewSet,
    StockMovementViewSet,
    ReturnEntryViewSet,
    StockSummaryView,
)

router = DefaultRouter()
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"products", ProductViewSet, basename="product")
router.register(r"raw-materials", RawMaterialViewSet, basename="raw-material")
router.register(r"invoices", InvoiceViewSet, basename="invoice")
router.register(r"payments", PaymentViewSet, basename="payment")
router.register(r"productions", ProductionViewSet, basename="production")
router.register(r"stock-movements", StockMovementViewSet, basename="stock-movement")
router.register(r"returns", ReturnEntryViewSet, basename="return")

urlpatterns = [
    path("", include(router.urls)),
    path("stock/", StockSummaryView.as_view(), name="stock-summary"),
]
