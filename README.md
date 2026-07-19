# AquaFlow — Microservices Edition

AquaFlow is split into three independently deployable services, each
with its own Postgres database and its own port. There is no shared
database and no cross-service foreign key — services only ever talk
to each other over plain HTTP/REST, the same way they'd talk to any
other team's API.

```
┌──────────────┐      ┌────────────────┐      ┌─────────────────┐
│   Catalog    │◄─────│   Inventory    │      │    Invoicing     │
│  (port 8001) │◄─────┤  (port 8002)   │      │   (port 8003)    │
│ Products     │      │ Production     │      │ Invoices         │
│ Raw materials│      │ Stock moves    │      │ Payments         │
│ Customers    │      │ Returns        │      │ PDF invoices     │
└──────┬───────┘      └────────────────┘◄─────┴────────┬─────────┘
       │                                                 │
       └───────────────── HTTP calls ────────────────────┘
                 (own DB each — catalog_db / inventory_db / invoicing_db)

                    Frontend (React + Vite)
              talks to all three base URLs directly
```

- **Catalog** owns Products, Raw Materials, Customers — the master
  data. It's the only service other services trust for stock levels,
  names, and prices.
- **Inventory** owns Production entries, Stock movements, Returns. It
  has no database column that stores a product's name permanently —
  it asks Catalog for that, and denormalizes it onto its own records
  at creation time (so history reads fast without a join).
- **Invoicing** owns Invoices, Invoice lines, Payments, and PDF
  generation. On invoice creation it calls Catalog to deduct stock and
  Inventory to log the movement — both calls are best-effort, so a
  brief Inventory outage still lets an invoice save.

## 1. Start Postgres (Docker)

```bash
cd infra
docker compose up -d
```

This starts one Postgres 16 container and creates three databases
inside it: `catalog_db`, `inventory_db`, `invoicing_db` (see
`infra/init-multiple-dbs.sh`). Default credentials are
`aquaflow` / `aquaflow` — change them in `docker-compose.yml` for
anything beyond local dev.

## 2. Run each service

Each service is a normal Django project. In three separate terminals:

```bash
# Catalog — port 8001
cd services/catalog
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_products     # loads the 17 products from the price list
python manage.py createsuperuser   # optional, for /admin/
python manage.py runserver 0.0.0.0:8001
```

```bash
# Inventory — port 8002
cd services/inventory
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 0.0.0.0:8002
```

```bash
# Invoicing — port 8003
cd services/invoicing
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 0.0.0.0:8003
```

Each `.env.example` already points at the others' default ports —
adjust `CATALOG_SERVICE_URL` / `INVENTORY_SERVICE_URL` if you deploy
them elsewhere.

No Docker/Postgres yet and just want to click around? Every service
falls back to SQLite if you set `USE_SQLITE=true` in its `.env` —
zero setup, but obviously not the real multi-database picture.

## 3. Run the frontend

```bash
cd frontend
cp .env.example .env.local   # only needed if your services run elsewhere
npm install
npm run dev
```

Open the printed local URL. The sidebar now includes a **Products
(admin)** page — add, edit, or delete products there; anything added
shows up immediately in the invoice line-item dropdown. Invoices get
a **Download PDF** button once saved, calling the Invoicing service's
`/api/invoices/<id>/pdf/` endpoint directly.

## Admin panels

Each service also exposes Django's built-in admin at `/admin/` (e.g.
`http://127.0.0.1:8001/admin/`) after `createsuperuser` — a second way
for an admin to add/edit products, customers, invoices, etc. directly.

## Notes on the microservice boundaries

- Nothing in `inventory` or `invoicing` has a Django `ForeignKey`
  pointing at a model in another service — that's not possible across
  separate databases anyway. Cross-service references are plain
  integer ID fields (`product_id`, `customer_id`) plus a denormalized
  name captured at write time.
- Service-to-service calls live in `catalog_client.py` /
  `clients.py` in each dependent service — small `requests`-based
  wrappers, the same shape you'd write for any external API.
- Side effects across services (stock deduction, movement logging)
  are wrapped in `try/except` and don't fail the primary request —
  a realistic tradeoff for a small team running independent services
  without a message queue in front of them yet. If this grows, the
  natural next step is swapping these synchronous calls for an event
  queue (e.g. Kafka/RabbitMQ) so services doesn't block on each other.
