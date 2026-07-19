from django.contrib import admin
from .models import Customer, Product, RawMaterial


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "territory", "phone", "created_at")
    search_fields = ("code", "name", "territory")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "unit", "rate", "stock", "is_active", "updated_at")
    list_editable = ("rate", "stock", "is_active")
    search_fields = ("name",)


@admin.register(RawMaterial)
class RawMaterialAdmin(admin.ModelAdmin):
    list_display = ("name", "unit", "stock", "created_at")
    search_fields = ("name",)
