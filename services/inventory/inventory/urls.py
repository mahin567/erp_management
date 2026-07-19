from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductionViewSet,
    RawMaterialReceiptViewSet,
    StockMovementViewSet,
    ReturnEntryViewSet,
    StockSummaryView,
    HealthView,
)

router = DefaultRouter()
router.register(r"productions", ProductionViewSet, basename="production")
router.register(r"raw-material-receipts", RawMaterialReceiptViewSet, basename="raw-material-receipt")
router.register(r"stock-movements", StockMovementViewSet, basename="stock-movement")
router.register(r"returns", ReturnEntryViewSet, basename="return")

urlpatterns = [
    path("", include(router.urls)),
    path("stock/", StockSummaryView.as_view(), name="stock-summary"),
    path("health/", HealthView.as_view(), name="health"),
]
