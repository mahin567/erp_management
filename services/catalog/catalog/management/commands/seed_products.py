from django.core.management.base import BaseCommand
from catalog.models import Product

# Source: PRICE LIST sheet (Product / Price columns).
# unit = "Carton" for pack-based items; each product name keeps the
# pack size from the sheet (e.g. "500GM * 20") so it's unambiguous on
# invoices — rate is the price per that pack/carton as listed.
PRODUCTS = [
    ("HUMIC (500GM * 20)", 1800),
    ("CHITA (17GM * 50)", 1250),
    ("GA3 (1GM * 100)", 5500),
    ("4CPA (100 ML * 24)", 1104),
    ("4CPA (500 ML * 12)", 2520),
    ("4CPA (1 LITER * 12)", 4788),
    ("GYPSUM (10KG * 1)", 260),
    ("MONO ZINC (10KG * 1)", 1900),
    ("HEPTA ZINC (1KG * 25)", 3375),
    ("MAGNESIUM (1KG * 25)", 1250),
    ("BORON 17% (500GM * 20)", 2600),
    ("SOLUBOR BORON 20% (100GM * 60)", 2700),
    ("SOLUBOR BORON 20% (500GM * 10)", 2050),
    ("PACLOBUTRAZOLE (1 LITER)", 1610),
    ("CYPERMETHRIN (400 ML * 12)", 3960),
    ("CYPERMETHRIN (100 ML * 24)", 2160),
    ("MONO ZINC (1KG * 25)", 4750),
]


class Command(BaseCommand):
    help = "Seed/update the product catalog from the AquaFlow price list."

    def handle(self, *args, **options):
        created, updated = 0, 0
        for name, price in PRODUCTS:
            product, was_created = Product.objects.update_or_create(
                name=name,
                defaults={"unit": "Carton", "rate": price},
            )
            created += 1 if was_created else 0
            updated += 0 if was_created else 1

        self.stdout.write(self.style.SUCCESS(
            f"Product catalog seeded: {created} created, {updated} updated (total {len(PRODUCTS)})."
        ))
