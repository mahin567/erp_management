"""
HTTP clients the Invoicing service uses to reach the Catalog and
Inventory services — the microservice boundary. No shared database,
no cross-service ORM foreign keys.
"""
import requests
from django.conf import settings

TIMEOUT = 5


def _catalog_base():
    return settings.CATALOG_SERVICE_URL.rstrip("/")


def _inventory_base():
    return settings.INVENTORY_SERVICE_URL.rstrip("/")


def get_customer(customer_id):
    resp = requests.get(f"{_catalog_base()}/customers/{customer_id}/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def list_customers():
    resp = requests.get(f"{_catalog_base()}/customers/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def create_customer(payload):
    resp = requests.post(f"{_catalog_base()}/customers/", json=payload, timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def get_product(product_id):
    resp = requests.get(f"{_catalog_base()}/products/{product_id}/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def adjust_product_stock(product_id, delta):
    resp = requests.post(
        f"{_catalog_base()}/products/{product_id}/adjust-stock/",
        json={"delta": str(delta)},
        timeout=TIMEOUT,
    )
    resp.raise_for_status()
    return resp.json()


def log_stock_movement(payload):
    """Best-effort call to Inventory to keep the stock ledger in sync."""
    resp = requests.post(f"{_inventory_base()}/stock-movements/", json=payload, timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()
