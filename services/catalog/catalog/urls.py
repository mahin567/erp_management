from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CustomerViewSet,
    ProductViewSet,
    RawMaterialViewSet,
    AdjustProductStockView,
    AdjustRawMaterialStockView,
    HealthView,
)

router = DefaultRouter()
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"products", ProductViewSet, basename="product")
router.register(r"raw-materials", RawMaterialViewSet, basename="raw-material")

urlpatterns = [
    path("", include(router.urls)),
    path("products/<int:pk>/adjust-stock/", AdjustProductStockView.as_view(), name="product-adjust-stock"),
    path("raw-materials/<int:pk>/adjust-stock/", AdjustRawMaterialStockView.as_view(), name="raw-material-adjust-stock"),
    path("health/", HealthView.as_view(), name="health"),
]
