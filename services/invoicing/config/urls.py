from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse({
        "service": "invoicing",
        "message": "AquaFlow Invoicing Service is running",
        "endpoints": ["/api/invoices/", "/api/invoices/<id>/pdf/", "/api/payments/", "/api/health/"],
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("invoicing.urls")),
]
