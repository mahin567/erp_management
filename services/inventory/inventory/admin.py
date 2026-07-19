from django.contrib import admin
from .models import Production, RawMaterialReceipt, StockMovement, ReturnEntry


@admin.register(Production)
class ProductionAdmin(admin.ModelAdmin):
    list_display = ("product_name", "date", "qty", "unit", "labor_cost", "created_at")
    search_fields = ("product_name",)


@admin.register(RawMaterialReceipt)
class RawMaterialReceiptAdmin(admin.ModelAdmin):
    list_display = ("material", "date", "qty", "unit", "supplier", "cost")
    search_fields = ("material", "supplier")


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ("product", "movement_type", "date", "change", "balance")
    search_fields = ("product",)


@admin.register(ReturnEntry)
class ReturnEntryAdmin(admin.ModelAdmin):
    list_display = ("customer_name", "product_name", "date", "qty", "value")
    search_fields = ("customer_name", "product_name")
