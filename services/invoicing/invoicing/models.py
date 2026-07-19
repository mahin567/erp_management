from django.db import models


class Invoice(models.Model):
    """
    References the Catalog service's Customer by id only. Customer
    details are denormalized at creation time — invoices are a
    historical record and shouldn't silently change if a customer's
    name/territory is edited later in Catalog.
    """
    customer_id = models.IntegerField()
    customer_code = models.CharField(max_length=50)
    customer_name = models.CharField(max_length=255)
    territory = models.CharField(max_length=255, blank=True)
    invoice_number = models.CharField(max_length=100, unique=True)
    date = models.DateField()
    discount_type = models.CharField(max_length=50, blank=True)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=50, default="Confirmed")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.invoice_number


class InvoiceLine(models.Model):
    invoice = models.ForeignKey(Invoice, related_name="lines", on_delete=models.CASCADE)
    product_id = models.IntegerField()
    product_name = models.CharField(max_length=255)
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    rate = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")

    def __str__(self):
        return f"{self.invoice.invoice_number} - {self.product_name}"


class Payment(models.Model):
    customer_id = models.IntegerField()
    customer_code = models.CharField(max_length=50, blank=True)
    customer_name = models.CharField(max_length=255, blank=True)
    date = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    method = models.CharField(max_length=100, blank=True)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer_name} - {self.amount}"
