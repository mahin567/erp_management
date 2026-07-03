import { createContext, useContext, useMemo, useReducer } from 'react';

const DEFAULT_CUSTOMER_CODE = 'C-0041';
const CUSTOMER_INFO = {
  [DEFAULT_CUSTOMER_CODE]: { name: 'Rahim Trading Co.', territory: 'Gazipur' },
};

const PRODUCT_STOCK_MAP = {
  '500ml Water (Carton)': '500ml',
  '1L Water (Carton)': '1l',
  '2L Water (Carton)': '2l',
  '5 Gallon Jar': '5gal',
};

const PRODUCTION_RECIPE = {
  '500ml Water Carton': { stockId: '500ml', rawBottles: 24 },
  '1L Water Carton': { stockId: '1l', rawBottles: 24 },
  '2L Water Carton': { stockId: '2l', rawBottles: 24 },
  '5 Gallon Jar': { stockId: '5gal', rawBosta: 1 },
};

const RAW_MATERIAL_MAP = {
  bottles: 'bottles',
  bosta: 'bosta',
};

const initialState = {
  invoices: [],
  payments: [],
  ledger: [],
  stockItems: [
    { id: '500ml', label: '500ml Carton', qty: 0, unit: 'cartons', capacity: 2000 },
    { id: '1l', label: '1L Carton', qty: 0, unit: 'cartons', capacity: 1600 },
    { id: '2l', label: '2L Carton', qty: 0, unit: 'cartons', capacity: 1200 },
    { id: '5gal', label: '5 Gallon Jar', qty: 0, unit: 'jars', capacity: 600 },
  ],
  rawMaterialStock: [
    { id: 'bottles', label: 'Empty bottles (raw)', qty: 0, unit: 'bottles', capacity: 60000 },
    { id: 'bosta', label: 'Empty Bosta (raw)', qty: 0, unit: 'bosta', capacity: 600 },
  ],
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

function getLastBalance(ledger, customerCode) {
  const entries = getCustomerLedgerEntries(ledger, customerCode);
  return entries.length ? entries[entries.length - 1].balance : 0;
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

function createLedgerEntry(state, entry) {
  const prevBalance = getCustomerBalance(state.ledger, entry.customerCode);
  const balance = prevBalance + (entry.debit || 0) - (entry.credit || 0);
  return { ...entry, balance };
}

function dataReducer(state, action) {
  switch (action.type) {
    case 'ADD_INVOICE': {
      const invoice = action.payload;
      const id = `INV-${Date.now()}`;
      const date = invoice.date || new Date().toISOString().slice(0, 10);
      const lines = invoice.lines.map((line) => ({ ...line }));
      const total = lines.reduce((sum, line) => sum + line.qty * line.rate, 0);
      const customerCode = invoice.customerCode || DEFAULT_CUSTOMER_CODE;
      const customerName = invoice.customerName || CUSTOMER_INFO[customerCode]?.name || 'Unknown';
      const territory = invoice.territory || CUSTOMER_INFO[customerCode]?.territory || 'Unknown';

      const updatedStockItems = state.stockItems.map((item) => {
        const consumed = lines.reduce((sum, line) => {
          return sum + (PRODUCT_STOCK_MAP[line.product] === item.id ? line.qty : 0);
        }, 0);
        return { ...item, qty: Math.max(0, item.qty - consumed) };
      });

      const movements = lines.map((line) => {
        const stockItem = PRODUCT_STOCK_MAP[line.product];
        const item = updatedStockItems.find((stock) => stock.id === stockItem);
        return {
          date,
          time: '',
          product: line.product,
          type: 'Invoice out',
          tone: 'danger',
          change: `−${line.qty} ${line.unit}`,
          ref: id,
          balance: item ? `${item.qty}` : '0',
        };
      });

      const invoiceRecord = {
        id,
        date,
        customerCode,
        customerName,
        territory,
        discountType: invoice.discountType,
        lines,
        total,
        status: 'Confirmed',
      };

      const ledgerEntry = createLedgerEntry(state, {
        date,
        desc: `Invoice — ${id}`,
        ref: id,
        accentRef: true,
        debit: total,
        credit: 0,
        customerCode,
        customerName,
        territory,
      });

      return {
        ...state,
        invoices: [...state.invoices, invoiceRecord],
        ledger: [...state.ledger, ledgerEntry],
        stockItems: updatedStockItems,
        stockMovements: [...movements, ...state.stockMovements],
      };
    }

    case 'ADD_PAYMENT': {
      const payment = action.payload;
      const id = `PAY-${Date.now()}`;
      const date = payment.date || new Date().toISOString().slice(0, 10);
      const customerCode = payment.customerCode || DEFAULT_CUSTOMER_CODE;
      const customerName = payment.customerName || CUSTOMER_INFO[customerCode]?.name || 'Unknown';
      const amount = Number(payment.amount) || 0;

      const paymentRecord = {
        id,
        date,
        customerCode,
        customerName,
        amount,
        method: payment.method,
        note: payment.note,
      };

      const ledgerEntry = createLedgerEntry(state, {
        date,
        desc: 'Payment received',
        ref: id,
        debit: 0,
        credit: amount,
        customerCode,
        customerName,
        territory: payment.territory || CUSTOMER_INFO[customerCode]?.territory || 'Unknown',
      });

      return {
        ...state,
        payments: [...state.payments, paymentRecord],
        ledger: [...state.ledger, ledgerEntry],
      };
    }

    case 'ADD_PRODUCTION': {
      const production = action.payload;
      const id = `PROD-${Date.now()}`;
      const date = production.date || new Date().toISOString().slice(0, 10);
      const recipe = PRODUCTION_RECIPE[production.product] || {};
      const producedQty = Number(production.qty) || 0;

      const updatedStockItems = state.stockItems.map((item) => {
        if (recipe.stockId === item.id) {
          return { ...item, qty: item.qty + producedQty };
        }
        return item;
      });

      const updatedRawMaterialStock = state.rawMaterialStock.map((item) => {
        if (recipe.rawBottles && item.id === RAW_MATERIAL_MAP.bottles) {
          return { ...item, qty: Math.max(0, item.qty - producedQty * recipe.rawBottles) };
        }
        if (recipe.rawBosta && item.id === RAW_MATERIAL_MAP.bosta) {
          return { ...item, qty: Math.max(0, item.qty - producedQty * recipe.rawBosta) };
        }
        return item;
      });

      const movement = {
        date,
        time: '',
        product: production.product,
        type: 'Production in',
        tone: 'success',
        change: `+${producedQty} ${production.unit}`,
        ref: id,
        balance:
          updatedStockItems.find((item) => item.id === recipe.stockId)?.qty.toString() || '0',
      };

      const productionEntry = {
        id,
        date,
        product: production.product,
        qty: producedQty,
        unit: production.unit,
        laborCost: Number(production.laborCost) || 0,
        note: production.note,
      };

      return {
        ...state,
        productionEntries: [...state.productionEntries, productionEntry],
        stockItems: updatedStockItems,
        rawMaterialStock: updatedRawMaterialStock,
        stockMovements: [movement, ...state.stockMovements],
      };
    }

    case 'ADD_RAW_RECEIPT': {
      const receipt = action.payload;
      const id = `REC-${Date.now()}`;
      const date = receipt.date || new Date().toISOString().slice(0, 10);
      const matchedId = receipt.material.toLowerCase().includes('bosta') ? RAW_MATERIAL_MAP.bosta : RAW_MATERIAL_MAP.bottles;
      const qty = Number(receipt.qty) || 0;

      const updatedRawMaterialStock = state.rawMaterialStock.map((item) => {
        if (item.id === matchedId) {
          return { ...item, qty: item.qty + qty };
        }
        return item;
      });

      const receiptRecord = {
        id,
        date,
        material: receipt.material,
        qty,
        unit: receipt.unit,
        supplier: receipt.supplier,
        cost: Number(receipt.cost) || 0,
        balance: updatedRawMaterialStock.find((item) => item.id === matchedId)?.qty || qty,
      };

      return {
        ...state,
        rawReceipts: [...state.rawReceipts, receiptRecord],
        rawMaterialStock: updatedRawMaterialStock,
      };
    }

    case 'ADD_RETURN': {
      const ret = action.payload;
      const id = `RTN-${Date.now()}`;
      const date = ret.date || new Date().toISOString().slice(0, 10);
      const stockItemId = PRODUCT_STOCK_MAP[ret.product];
      const qty = Number(ret.qty) || 0;
      const balanceAfter = state.stockItems.find((item) => item.id === stockItemId)?.qty || 0;

      const updatedStockItems = state.stockItems.map((item) => {
        if (item.id === stockItemId) {
          return { ...item, qty: item.qty + qty };
        }
        return item;
      });

      const updatedRawMaterialStock = [...state.rawMaterialStock];
      const movement = {
        date,
        time: '',
        product: ret.product,
        type: 'Return in',
        tone: 'accent',
        change: `+${qty} ${ret.unit}`,
        ref: ret.ref || id,
        balance: `${balanceAfter + qty}`,
      };

      const customerCode = ret.customerCode || DEFAULT_CUSTOMER_CODE;
      const customerName = ret.customerName || CUSTOMER_INFO[customerCode]?.name || 'Unknown';
      const amount = Number(ret.value) || 0;

      const ledgerEntry = createLedgerEntry(state, {
        date,
        desc: 'Return processed',
        ref: ret.ref || id,
        debit: 0,
        credit: amount,
        customerCode,
        customerName,
        territory: ret.territory || CUSTOMER_INFO[customerCode]?.territory || 'Unknown',
      });

      const returnRecord = {
        id,
        date,
        customerCode,
        customerName,
        product: ret.product,
        qty,
        unit: ret.unit,
        value: formatCurrency(amount),
        valueAmount: amount,
        ref: ret.ref,
      };

      return {
        ...state,
        returns: [...state.returns, returnRecord],
        ledger: [...state.ledger, ledgerEntry],
        stockItems: updatedStockItems,
        stockMovements: [movement, ...state.stockMovements],
      };
    }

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
    icon: item.id === '5gal' ? 'droplet' : 'package',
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
  };
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const derived = useMemo(() => buildDerived(state), [state]);

  const value = useMemo(
    () => ({
      state,
      ...derived,
      addInvoice: (invoice) => dispatch({ type: 'ADD_INVOICE', payload: invoice }),
      addPayment: (payment) => dispatch({ type: 'ADD_PAYMENT', payload: payment }),
      addProduction: (production) => dispatch({ type: 'ADD_PRODUCTION', payload: production }),
      addRawMaterialReceipt: (receipt) => dispatch({ type: 'ADD_RAW_RECEIPT', payload: receipt }),
      addReturn: (ret) => dispatch({ type: 'ADD_RETURN', payload: ret }),
      getCustomerBalance: (customerCode = DEFAULT_CUSTOMER_CODE) => getCustomerBalance(state.ledger, customerCode),
      getLedgerEntries: (customerCode = DEFAULT_CUSTOMER_CODE) => getCustomerLedgerEntries(state.ledger, customerCode),
    }),
    [state, derived]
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
