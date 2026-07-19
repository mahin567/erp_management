from decimal import Decimal

from django.http import HttpResponse
from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from . import clients
from .models import Invoice, InvoiceLine, Payment
from .serializers import InvoiceSerializer, PaymentSerializer
from .pdf import render_invoice_pdf


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all().order_by("-date", "-created_at")
    serializer_class = InvoiceSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        lines_data = data.pop("lines", [])
        customer_id = data.get("customer")

        # Cross-service call: resolve customer details from Catalog so
        # the invoice keeps an accurate snapshot even if the customer
        # record changes later.
        try:
            customer = clients.get_customer(customer_id)
            data.setdefault("customerCode", customer.get("code", ""))
            data.setdefault("customerName", customer.get("name", ""))
            data.setdefault("territory", customer.get("territory", ""))
        except Exception:
            pass

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        invoice = serializer.save()

        total = Decimal("0")
        for line_data in lines_data:
            product_id = line_data.get("product")
            if not product_id:
                continue
            qty = Decimal(str(line_data.get("qty", 0)))
            rate = Decimal(str(line_data.get("rate", 0)))

            product_name = line_data.get("product_name", "")
            try:
                product = clients.get_product(product_id)
                product_name = product.get("name", product_name)
            except Exception:
                pass

            InvoiceLine.objects.create(
                invoice=invoice,
                product_id=product_id,
                product_name=product_name or f"Product #{product_id}",
                qty=qty,
                rate=rate,
                unit=line_data.get("unit", "Carton"),
            )
            total += qty * rate

            # Best-effort cross-service side effects: deduct stock in
            # Catalog and record the movement in Inventory. Neither
            # failure should block the invoice from being saved.
            try:
                clients.adjust_product_stock(product_id, -qty)
            except Exception:
                pass
            try:
                clients.log_stock_movement({
                    "date": str(invoice.date),
                    "product": product_name or f"Product #{product_id}",
                    "type": "Sale",
                    "tone": "danger",
                    "change": f"-{qty}",
                    "ref": invoice.invoice_number,
                    "balance": "",
                })
            except Exception:
                pass

        if not data.get("total") and lines_data:
            invoice.total = total
            invoice.save(update_fields=["total"])

        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(invoice).data, status=status.HTTP_201_CREATED, headers=headers)


class InvoicePdfView(APIView):
    def get(self, request, pk):
        try:
            invoice = Invoice.objects.prefetch_related("lines").get(pk=pk)
        except Invoice.DoesNotExist:
            return Response({"detail": "Invoice not found"}, status=status.HTTP_404_NOT_FOUND)

        buffer = render_invoice_pdf(invoice)
        response = HttpResponse(buffer.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = f'inline; filename="{invoice.invoice_number}.pdf"'
        return response


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all().order_by("-date", "-created_at")
    serializer_class = PaymentSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        try:
            customer = clients.get_customer(data.get("customer"))
            data.setdefault("customerCode", customer.get("code", ""))
            data.setdefault("customerName", customer.get("name", ""))
        except Exception:
            pass
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        payment = serializer.save()
        headers = self.get_success_headers(serializer.data)
        return Response(self.get_serializer(payment).data, status=status.HTTP_201_CREATED, headers=headers)


class HealthView(APIView):
    def get(self, request):
        return Response({"service": "invoicing", "status": "ok"})
