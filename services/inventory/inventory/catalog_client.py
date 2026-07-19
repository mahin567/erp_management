"""
Thin HTTP client the Inventory service uses to talk to the Catalog
service. This is the microservice boundary in action: no shared
database, no ORM foreign key — just REST calls between services.
"""
import requests
from django.conf import settings

TIMEOUT = 5


def _base():
    return settings.CATALOG_SERVICE_URL.rstrip("/")


def get_product(product_id):
    resp = requests.get(f"{_base()}/products/{product_id}/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def list_products():
    resp = requests.get(f"{_base()}/products/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def list_raw_materials():
    resp = requests.get(f"{_base()}/raw-materials/", timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def adjust_product_stock(product_id, delta):
    resp = requests.post(
        f"{_base()}/products/{product_id}/adjust-stock/",
        json={"delta": str(delta)},
        timeout=TIMEOUT,
    )
    resp.raise_for_status()
    return resp.json()


def get_or_create_raw_material(name, unit):
    materials = list_raw_materials()
    for m in materials:
        if m["name"] == name:
            return m
    resp = requests.post(f"{_base()}/raw-materials/", json={"name": name, "unit": unit, "stock": 0}, timeout=TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def adjust_raw_material_stock(raw_material_id, delta):
    resp = requests.post(
        f"{_base()}/raw-materials/{raw_material_id}/adjust-stock/",
        json={"delta": str(delta)},
        timeout=TIMEOUT,
    )
    resp.raise_for_status()
    return resp.json()
