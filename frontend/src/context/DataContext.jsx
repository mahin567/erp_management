import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const DEFAULT_CUSTOMER_CODE = 'C-0041';
const CUSTOMER_INFO = {
  [DEFAULT_CUSTOMER_CODE]: { name: 'Rahim Trading Co.', territory: 'Gazipur' },
};

// Three independent microservices, three base URLs. Each one is its own
// deployable service with its own database — the frontend simply calls
// whichever service owns the data it needs.
const CATALOG_API_URL = import.meta.env.VITE_CATALOG_API_URL || 'http://127.0.0.1:8001/api';
const INVENTORY_API_URL = import.meta.env.VITE_INVENTORY_API_URL || 'http://127.0.0.1:8002/api';
const INVOICING_API_URL = import.meta.env.VITE_INVOICING_API_URL || 'http://127.0.0.1:8003/api';

const initialState = {
  customers: [],
  products: [],
  rawMaterials: [],
  invoices: [],
  payments: [],
  ledger: [],
  stockItems: [],
  rawMaterialStock: [],
  stockMovements: [],
  productionEntries: [],
  rawReceipts: [],
  returns: [],
};

const DataContext = createContext(null);

function getCustomerLedgerEntries(ledger, customerCode) {
  return ledger.filter((entry) => entry.customerCode === customerCode);
}

function getCustomerBalance(ledger, customerCode) {
  return getCustomerLedgerEntries(ledger, customerCode).reduce(
    (balance, entry) => balance + (entry.debit || 0) - (entry.credit || 0),
    0
  );
}

function formatCurrency(amount) {
  return `৳${amount.toLocaleString()}`;
}

function getFillForLevel(qty, capacity) {
  if (capacity === 0) return 'fill-ok';
  const ratio = qty / capacity;
  if (ratio < 0.25) return 'fill-danger';
  if (ratio < 0.6) return 'fill-warn';
  return 'fill-ok';
}

function createLedgerEntry(entry) {
  return { ...entry, balance: (entry.prevBalance || 0) + (entry.debit || 0) - (entry.credit || 0) };
}

function normalizeInvoice(apiInvoice) {
  return {
    id: apiInvoice.invoiceNumber || apiInvoice.id,
    dbId: apiInvoice.id,
    date: apiInvoice.date,
    customerCode: apiInvoice.customerCode || '',
    customerName: apiInvoice.customerName || 'Unknown',
    territory: apiInvoice.territory || 'Unknown',
    discountType: apiInvoice.discountType || '',
    lines: (apiInvoice.lines || []).map((line) => ({
      id: line.id,
      product: line.product_name || line.product,
      qty: Number(line.qty || 0),
      rate: Number(line.rate || 0),
      unit: line.unit || 'Carton',
    })),
    total: Number(apiInvoice.total || 0),
    status: apiInvoice.status || 'Confirmed',
  };
}

function normalizePayment(apiPayment) {
  return {
    id: apiPayment.id,
    date: apiPayment.date,
    customerCode: apiPayment.customerCode || '',
    customerName: apiPayment.customerName || 'Unknown',
    amount: Number(apiPayment.amount || 0),
    method: apiPayment.method || '',
    note: apiPayment.note || '',
  };
}

function normalizeProduct(apiProduct) {
  return {
    id: apiProduct.id,
    name: apiProduct.name,
    unit: apiProduct.unit || 'Carton',
    rate: Number(apiProduct.rate || 0),
    stock: Number(apiProduct.stock || 0),
    isActive: apiProduct.is_active !== false,
  };
}

function normalizeProduction(apiProduction) {
  return {
    id: apiProduction.id,
    date: apiProduction.date,
    product: apiProduction.productName || apiProduction.product,
    qty: Number(apiProduction.qty || 0),
    unit: apiProduction.unit || 'Carton',
    laborCost: Number(apiProduction.laborCost || 0),
    note: apiProduction.note || '',
  };
}

function normalizeStockMovement(apiMovement) {
  return {
    date: apiMovement.date,
    time: apiMovement.time || '',
    product: apiMovement.product,
    type: apiMovement.type || 'Stock movement',
    tone: apiMovement.tone || 'neutral',
    change: apiMovement.change || '',
    ref: apiMovement.ref || '',
    balance: apiMovement.balance || '0',
  };
}

function normalizeReturn(apiReturn) {
  return {
    id: apiReturn.id,
    date: apiReturn.date,
    customerCode: apiReturn.customerCode || '',
    customerName: apiReturn.customerName || 'Unknown',
    product: apiReturn.productName || apiReturn.product,
    qty: Number(apiReturn.qty || 0),
    unit: apiReturn.unit || 'Carton',
    value: formatCurrency(Number(apiReturn.value || 0)),
    valueAmount: Number(apiReturn.value || 0),
    ref: apiReturn.ref || '',
  };
}

function buildLedgerEntries(invoices, payments, returns) {
  const ledger = [];
  const balances = {};

  const pushEntry = ({ customerCode, customerName, territory, date, desc, ref, debit, credit }) => {
    const prevBalance = balances[customerCode] || 0;
    const balance = prevBalance + (debit || 0) - (credit || 0);
    balances[customerCode] = balance;
    ledger.push(createLedgerEntry({ customerCode, customerName, territory, date, desc, ref, debit, credit, prevBalance, balance }));
  };

  invoices.forEach((invoice) => {
    pushEntry({
      customerCode: invoice.customerCode,
      customerName: invoice.customerName,
      territory: invoice.territory,
      date: invoice.date,
      desc: `Invoice — ${invoice.id}`,
      ref: invoice.id,
      debit: Number(invoice.total || 0),
      credit: 0,
    });
  });

  payments.forEach((payment) => {
    pushEntry({
      customerCode: payment.customerCode,
      customerName: payment.customerName,
      territory: 'Unknown',
      date: payment.date,
      desc: 'Payment received',
      ref: payment.id,
      debit: 0,
      credit: Number(payment.amount || 0),
    });
  });

  returns.forEach((ret) => {
    pushEntry({
      customerCode: ret.customerCode,
      customerName: ret.customerName,
      territory: 'Unknown',
      date: ret.date,
      desc: 'Return processed',
      ref: ret.ref || ret.id,
      debit: 0,
      credit: Number(ret.valueAmount || 0),
    });
  });

  return ledger;
}

function dataReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE_DATA':
      return action.payload;
    default:
      return state;
  }
}

function buildDerived(state) {
  const recentInvoices = [...state.invoices].slice(-5).reverse();
  const totalSales = state.invoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const totalOutstanding = state.ledger.reduce((sum, entry) => sum + (entry.debit || 0) - (entry.credit || 0), 0);
  const finishedStock = state.stockItems.reduce((sum, item) => sum + item.qty, 0);
  const productionToday = state.productionEntries.filter((entry) => entry.date === new Date().toISOString().slice(0, 10)).reduce((sum, entry) => sum + entry.qty, 0);

  const stockLevels = state.stockItems.map((item) => ({
    label: item.label,
    value: item.qty.toLocaleString(),
    percent: item.capacity ? Math.min(100, Math.round((item.qty / item.capacity) * 100)) : 0,
    fill: getFillForLevel(item.qty, item.capacity),
    color: item.qty / item.capacity < 0.3 ? 'var(--danger)' : item.qty / item.capacity < 0.6 ? 'var(--warning)' : undefined,
  }));

  const stockCards = state.stockItems.map((item) => ({
    icon: 'package',
    name: item.label,
    qty: item.qty.toLocaleString(),
    unit: item.unit,
    percent: item.capacity ? Math.min(100, Math.round((item.qty / item.capacity) * 100)) : 0,
    fill: getFillForLevel(item.qty, item.capacity),
    color: item.qty / item.capacity < 0.3 ? 'var(--danger)' : item.qty / item.capacity < 0.6 ? 'var(--warning)' : undefined,
    iconBg: item.qty / item.capacity < 0.3 ? 'var(--danger-bg)' : item.qty / item.capacity < 0.6 ? 'var(--warning-bg)' : 'var(--accent-bg)',
    iconColor: item.qty / item.capacity < 0.3 ? 'var(--danger)' : item.qty / item.capacity < 0.6 ? 'var(--warning)' : 'var(--accent)',
  }));

  const customerSummaryMap = state.ledger.reduce((map, entry) => {
    const code = entry.customerCode || DEFAULT_CUSTOMER_CODE;
    const existing = map[code] || {
      code,
      name: CUSTOMER_INFO[code]?.name || entry.customerName || 'Unknown',
      territory: CUSTOMER_INFO[code]?.territory || entry.territory || 'Unknown',
      invoices: 0,
      invoiced: 0,
      paid: 0,
      due: 0,
      status: 'Current',
    };
    if (entry.debit) {
      existing.invoices += 1;
      existing.invoiced += entry.debit;
      existing.due += entry.debit;
    }
    if (entry.credit) {
      existing.paid += entry.credit;
      existing.due -= entry.credit;
    }
    existing.status = existing.due > 0 ? (existing.due > 5000 ? 'Overdue' : 'Due') : 'Current';
    existing.tone = existing.status === 'Overdue' ? 'danger' : existing.status === 'Due' ? 'warning' : 'success';
    map[code] = existing;
    return map;
  }, {});

  const topCustomers = Object.values(customerSummaryMap)
    .sort((a, b) => b.due - a.due)
    .slice(0, 4)
    .map((customer) => ({
      code: customer.code,
      name: customer.name,
      territory: customer.territory,
      invoiced: formatCurrency(customer.invoiced),
      paid: formatCurrency(customer.paid),
      due: formatCurrency(customer.due),
      status: customer.status,
      tone: customer.tone,
    }));

  const territorySales = Object.values(customerSummaryMap).map((customer) => ({
    territory: customer.territory,
    invoices: customer.invoices,
    gross: formatCurrency(customer.invoiced),
    returns: '৳0',
    net: formatCurrency(customer.invoiced),
    collected: formatCurrency(customer.paid),
    outstanding: formatCurrency(customer.due),
    tone: customer.tone === 'success' ? 'var(--success)' : 'var(--warning)',
  }));

  const recentPayments = [...state.payments].slice(-3).reverse();

  return {
    products: state.products,
    rawMaterials: state.rawMaterials,
    recentInvoices,
    totalSales,
    totalOutstanding,
    finishedStock,
    productionToday,
    stockLevels,
    stockCards,
    topCustomers,
    territorySales,
    recentPayments,
    rawReceipts: state.rawReceipts,
    stockMovements: state.stockMovements,
    productionEntries: state.productionEntries,
    ledgerEntries: state.ledger,
    stockItems: state.stockItems,
    rawMaterialStock: state.rawMaterialStock,
    returns: state.returns,
  };
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const errorBody = await response.json();
      detail = errorBody.detail || JSON.stringify(errorBody);
    } catch (error) {
      // Ignore JSON parse errors and fall back to the status text.
    }
    throw new Error(`Request failed (${response.status}): ${detail}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

async function buildRemoteState() {
  const [customers, products, rawMaterials, invoices, payments, productions, stockMovements, returns, stockSummary] = await Promise.all([
    fetchJson(`${CATALOG_API_URL}/customers/`),
    fetchJson(`${CATALOG_API_URL}/products/`),
    fetchJson(`${CATALOG_API_URL}/raw-materials/`),
    fetchJson(`${INVOICING_API_URL}/invoices/`),
    fetchJson(`${INVOICING_API_URL}/payments/`),
    fetchJson(`${INVENTORY_API_URL}/productions/`),
    fetchJson(`${INVENTORY_API_URL}/stock-movements/`),
    fetchJson(`${INVENTORY_API_URL}/returns/`),
    fetchJson(`${INVENTORY_API_URL}/stock/`).catch(() => ({ stockItems: [], rawMaterialStock: [] })),
  ]);

  const normalizedInvoices = (invoices || []).map(normalizeInvoice);
  const normalizedPayments = (payments || []).map(normalizePayment);
  const normalizedProducts = (products || []).map(normalizeProduct);
  const normalizedProductions = (productions || []).map(normalizeProduction);
  const normalizedMovements = (stockMovements || []).map(normalizeStockMovement);
  const normalizedReturns = (returns || []).map(normalizeReturn);
  const normalizedStockItems = (stockSummary.stockItems || []).map((item, index) => ({
    id: item.id || `${index}`,
    label: item.label || 'Stock item',
    qty: Number(item.qty || 0),
    unit: item.unit || 'units',
    capacity: Number(item.capacity || 1000),
  }));
  const normalizedRawMaterialStock = (stockSummary.rawMaterialStock || []).map((item, index) => ({
    id: item.id || `${index}`,
    label: item.label || 'Raw material',
    qty: Number(item.qty || 0),
    unit: item.unit || 'units',
    capacity: Number(item.capacity || 10000),
  }));

  return {
    ...initialState,
    customers,
    products: normalizedProducts,
    rawMaterials: rawMaterials || [],
    invoices: normalizedInvoices,
    payments: normalizedPayments,
    ledger: buildLedgerEntries(normalizedInvoices, normalizedPayments, normalizedReturns),
    stockItems: normalizedStockItems,
    rawMaterialStock: normalizedRawMaterialStock,
    stockMovements: normalizedMovements,
    productionEntries: normalizedProductions,
    rawReceipts: [],
    returns: normalizedReturns,
  };
}

async function ensureCustomer(customerCode, customerName, territory) {
  const customers = await fetchJson(`${CATALOG_API_URL}/customers/`);
  const normalizedCode = customerCode || DEFAULT_CUSTOMER_CODE;
  const normalizedName = customerName || 'Unknown';
  const existingCustomer = customers.find((customer) => customer.code === normalizedCode || customer.name === normalizedName);

  if (existingCustomer) {
    return existingCustomer.id;
  }

  const created = await fetchJson(`${CATALOG_API_URL}/customers/`, {
    method: 'POST',
    body: JSON.stringify({
      code: normalizedCode,
      name: normalizedName,
      territory: territory || 'Unknown',
      phone: '',
      address: '',
    }),
  });

  return created.id;
}

async function ensureProduct(productName) {
  const products = await fetchJson(`${CATALOG_API_URL}/products/`);
  const normalizedName = productName || 'Unknown product';
  const existingProduct = products.find((product) => product.name === normalizedName);

  if (existingProduct) {
    return existingProduct.id;
  }

  const created = await fetchJson(`${CATALOG_API_URL}/products/`, {
    method: 'POST',
    body: JSON.stringify({ name: normalizedName, unit: 'Carton', rate: 0, stock: 0 }),
  });

  return created.id;
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const derived = useMemo(() => buildDerived(state), [state]);

  const refreshData = useMemo(
    () => async () => {
      const nextState = await buildRemoteState();
      dispatch({ type: 'HYDRATE_DATA', payload: nextState });
      return nextState;
    },
    []
  );

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const value = useMemo(
    () => ({
      state,
      ...derived,
      apiUrls: { catalog: CATALOG_API_URL, inventory: INVENTORY_API_URL, invoicing: INVOICING_API_URL },
      refreshData,
      addProduct: async (product) => {
        await fetchJson(`${CATALOG_API_URL}/products/`, {
          method: 'POST',
          body: JSON.stringify({
            name: product.name,
            unit: product.unit || 'Carton',
            rate: Number(product.rate || 0),
            stock: Number(product.stock || 0),
          }),
        });
        await refreshData();
      },
      updateProduct: async (id, patch) => {
        await fetchJson(`${CATALOG_API_URL}/products/${id}/`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        await refreshData();
      },
      deleteProduct: async (id) => {
        await fetchJson(`${CATALOG_API_URL}/products/${id}/`, { method: 'DELETE' });
        await refreshData();
      },
      addInvoice: async (invoice) => {
        const customerId = await ensureCustomer(invoice.customerCode, invoice.customerName, invoice.territory);
        const lines = await Promise.all(
          (invoice.lines || []).map(async (line) => ({
            product: await ensureProduct(line.product),
            qty: Number(line.qty || 0),
            rate: Number(line.rate || 0),
            unit: line.unit || 'Carton',
          }))
        );

        const payload = {
          customer: customerId,
          invoiceNumber: invoice.id || `INV-${Date.now()}`,
          date: invoice.date || new Date().toISOString().slice(0, 10),
          discountType: invoice.discountType || '',
          total: Number(invoice.total || 0),
          status: 'Confirmed',
          lines,
        };

        const created = await fetchJson(`${INVOICING_API_URL}/invoices/`, { method: 'POST', body: JSON.stringify(payload) });
        await refreshData();
        return created;
      },
      addPayment: async (payment) => {
        const customerId = await ensureCustomer(payment.customerCode, payment.customerName, payment.territory);
        await fetchJson(`${INVOICING_API_URL}/payments/`, {
          method: 'POST',
          body: JSON.stringify({
            customer: customerId,
            date: payment.date || new Date().toISOString().slice(0, 10),
            amount: Number(payment.amount || 0),
            method: payment.method || '',
            note: payment.note || '',
          }),
        });
        await refreshData();
      },
      addProduction: async (production) => {
        await fetchJson(`${INVENTORY_API_URL}/productions/`, {
          method: 'POST',
          body: JSON.stringify({
            product: await ensureProduct(production.product),
            date: production.date || new Date().toISOString().slice(0, 10),
            qty: Number(production.qty || 0),
            unit: production.unit || 'Carton',
            laborCost: Number(production.laborCost || 0),
            note: production.note || '',
          }),
        });
        await refreshData();
      },
      addRawMaterialReceipt: async (receipt) => {
        await fetchJson(`${INVENTORY_API_URL}/raw-material-receipts/`, {
          method: 'POST',
          body: JSON.stringify({
            material: receipt.material || 'Raw material',
            date: receipt.date || new Date().toISOString().slice(0, 10),
            qty: Number(receipt.qty || 0),
            unit: receipt.unit || 'units',
            supplier: receipt.supplier || '',
            cost: Number(receipt.cost || 0),
          }),
        });
        await refreshData();
      },
      addReturn: async (ret) => {
        const customerId = await ensureCustomer(ret.customerCode, ret.customerName, ret.territory);
        await fetchJson(`${INVENTORY_API_URL}/returns/`, {
          method: 'POST',
          body: JSON.stringify({
            customer: customerId,
            date: ret.date || new Date().toISOString().slice(0, 10),
            product: await ensureProduct(ret.product),
            qty: Number(ret.qty || 0),
            unit: ret.unit || 'Carton',
            value: Number(ret.value || 0),
            ref: ret.ref || '',
          }),
        });
        await refreshData();
      },
      getInvoicePdfUrl: (dbId) => `${INVOICING_API_URL}/invoices/${dbId}/pdf/`,
      getCustomerBalance: (customerCode = DEFAULT_CUSTOMER_CODE) => getCustomerBalance(state.ledger, customerCode),
      getLedgerEntries: (customerCode = DEFAULT_CUSTOMER_CODE) => getCustomerLedgerEntries(state.ledger, customerCode),
    }),
    [state, derived, refreshData]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
