from django.db import models


class Production(models.Model):
    """
    References the Catalog service's Product by id only (product_id) —
    there is no foreign key across services. product_name/unit are
    denormalized copies captured at creation time for fast reads/history.
    """
    product_id = models.IntegerField()
    product_name = models.CharField(max_length=255)
    date = models.DateField()
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")
    labor_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product_name} - {self.qty}"


class RawMaterialReceipt(models.Model):
    """Raw material purchase/receipt entries; raw material stock itself lives in Catalog."""
    raw_material_id = models.IntegerField(null=True, blank=True)
    material = models.CharField(max_length=255)
    date = models.DateField()
    qty = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="units")
    supplier = models.CharField(max_length=255, blank=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.material} +{self.qty}"


class StockMovement(models.Model):
    date = models.DateField()
    time = models.CharField(max_length=20, blank=True)
    product = models.CharField(max_length=255)
    movement_type = models.CharField(max_length=50)
    tone = models.CharField(max_length=20, default="neutral")
    change = models.CharField(max_length=100)
    ref = models.CharField(max_length=100, blank=True)
    balance = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product} - {self.movement_type}"


class ReturnEntry(models.Model):
    customer_id = models.IntegerField(null=True, blank=True)
    customer_code = models.CharField(max_length=50, blank=True)
    customer_name = models.CharField(max_length=255, blank=True)
    product_id = models.IntegerField(null=True, blank=True)
    product_name = models.CharField(max_length=255, blank=True)
    date = models.DateField()
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")
    value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    ref = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer_name} - {self.product_name}"
