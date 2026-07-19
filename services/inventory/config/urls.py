from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse({
        "service": "inventory",
        "message": "AquaFlow Inventory Service is running",
        "endpoints": ["/api/productions/", "/api/stock-movements/", "/api/returns/", "/api/stock/", "/api/health/"],
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("inventory.urls")),
]
