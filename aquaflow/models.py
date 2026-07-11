from django.db import models


class Customer(models.Model):
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    territory = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=255, unique=True)
    unit = models.CharField(max_length=50, default="Carton")
    rate = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class RawMaterial(models.Model):
    name = models.CharField(max_length=255, unique=True)
    unit = models.CharField(max_length=50, default="units")
    stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Invoice(models.Model):
    customer = models.ForeignKey(Customer, related_name="invoices", on_delete=models.CASCADE)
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
    product = models.ForeignKey(Product, related_name="invoice_lines", on_delete=models.PROTECT)
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    rate = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")

    def __str__(self):
        return f"{self.invoice.invoice_number} - {self.product.name}"


class Payment(models.Model):
    customer = models.ForeignKey(Customer, related_name="payments", on_delete=models.CASCADE)
    date = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    method = models.CharField(max_length=100, blank=True)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer.name} - {self.amount}"


class Production(models.Model):
    product = models.ForeignKey(Product, related_name="productions", on_delete=models.PROTECT)
    date = models.DateField()
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")
    labor_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product.name} - {self.qty}"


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
    customer = models.ForeignKey(Customer, related_name="returns", on_delete=models.CASCADE)
    date = models.DateField()
    product = models.ForeignKey(Product, related_name="returns", on_delete=models.PROTECT)
    qty = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=50, default="Carton")
    value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    ref = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer.name} - {self.product.name}"
