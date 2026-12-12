// Shared helpers for validating / formatting products

// Accepts "22/08/2023" (dd/mm/yyyy) or "2023-08-22" (from <input type="date">)
function parseDate(value) {
  if (value instanceof Date) return isNaN(value) ? null : value;
  const s = String(value || '').trim();
  let d, m, y;
  let match = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) [, d, m, y] = match;
  else if ((match = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) [, y, m, d] = match;
  else return null;
  const date = new Date(Date.UTC(+y, +m - 1, +d));
  // reject impossible dates such as 31/02/2023
  if (date.getUTCDate() !== +d || date.getUTCMonth() !== +m - 1) return null;
  return date;
}

// Accepts 5000000, "5000000", "5.000.000" or "5,000,000"
function parseNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  const s = String(value ?? '').replace(/[.,\s]/g, '');
  return /^\d+$/.test(s) ? Number(s) : null;
}

function validateProduct(body = {}) {
  const errors = {};
  const text = (k) => (typeof body[k] === 'string' ? body[k].trim() : body[k] == null ? '' : String(body[k]).trim());

  const data = {
    ProductCode: text('ProductCode'),
    ProductName: text('ProductName'),
    ProductDate: parseDate(body.ProductDate),
    ProductOriginPrice: parseNumber(body.ProductOriginPrice),
    Quantity: parseNumber(body.Quantity),
    ProductStoreCode: text('ProductStoreCode')
  };

  if (!data.ProductCode) errors.ProductCode = 'Product Code is required';
  if (!data.ProductName) errors.ProductName = 'Product Name is required';
  if (!data.ProductDate) errors.ProductDate = 'Product Date is required (dd/mm/yyyy)';
  if (data.ProductOriginPrice === null) errors.ProductOriginPrice = 'Origin Price must be a number ≥ 0';
  if (data.Quantity === null) errors.Quantity = 'Quantity must be a whole number ≥ 0';
  if (!data.ProductStoreCode) errors.ProductStoreCode = 'Store Code is required';

  return { data, errors, ok: Object.keys(errors).length === 0 };
}

const formatPrice = (n) => Number(n || 0).toLocaleString('vi-VN'); // 5.000.000

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  const pad = (x) => String(x).padStart(2, '0');
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; // 22/08/2023
}

// Question 3: same ProductStoreCode grouped together, descending order
function buildQuery({ store, sort } = {}) {
  const filter = store ? { ProductStoreCode: store } : {};
  const sortBy =
    sort === 'store_desc'
      ? { ProductStoreCode: -1, ProductOriginPrice: -1 } // group by store (Z→A), then price high→low
      : { _id: 1 }; // insertion order
  return { filter, sortBy };
}

module.exports = { parseDate, parseNumber, validateProduct, formatPrice, formatDate, buildQuery };
