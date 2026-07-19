from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse({
        "service": "catalog",
        "message": "AquaFlow Catalog Service is running",
        "endpoints": ["/api/customers/", "/api/products/", "/api/raw-materials/", "/api/health/"],
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("catalog.urls")),
]
