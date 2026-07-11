from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse({
        "message": "Aquaflow API is running",
        "endpoints": [
            "/api/customers/",
            "/api/products/",
            "/api/invoices/",
            "/api/payments/",
            "/api/productions/",
            "/api/stock/",
        ],
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("aquaflow.urls")),
]
