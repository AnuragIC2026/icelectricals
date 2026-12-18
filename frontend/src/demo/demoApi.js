/**
 * Demo mode: a stand-in for the IC Electricals backend that runs entirely in
 * the browser, so the UI can be previewed (e.g. on GitHub Pages) with no
 * server or database.
 *
 * Only active when the app is built with VITE_DEMO=true. Read-only data comes
 * from snapshot.json — real responses recorded from the actual backend after
 * seeding it — so every screen gets exactly the shapes it gets in production.
 * Changes made while browsing (cart, wishlist, addresses, orders, admin
 * edits) are kept in this browser's localStorage only and can be wiped with
 * resetDemo().
 */
import snapshot from "./snapshot.json";

const STATE_KEY = "ic_demo_state_v5";
const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

export const DEMO_ACCOUNTS = {
  admin: { email: snapshot.auth.admin.email, password: "AdminPass123!" },
  customer: { email: snapshot.auth.customer.email, password: "CustomerPass123!" },
};

const R = snapshot.responses;
const POINTS = { name: "IC Points", rupeesPerPoint: 118, pointValue: 1, minRedeem: 10, redeemStep: 10 };
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => new Date().toISOString();

class DemoError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// --------------------------------------------------------------------------
// State
// --------------------------------------------------------------------------

function initialState() {
  const productDetails = {};
  const productReviews = {};
  for (const [key, value] of Object.entries(R)) {
    let m = key.match(/^public GET \/products\/([^/]+)$/);
    if (m) productDetails[m[1]] = value.data;
    m = key.match(/^public GET \/products\/([^/]+)\/reviews$/);
    if (m) productReviews[m[1]] = value;
  }
  const adminOrders = {};
  const myOrders = {};
  const adminCustomers = {};
  for (const [key, value] of Object.entries(R)) {
    let m = key.match(/^admin GET \/admin\/orders\/(\d+)$/);
    if (m) adminOrders[m[1]] = value.data;
    m = key.match(/^customer GET \/orders\/(\d+)$/);
    if (m) myOrders[m[1]] = value.data;
    m = key.match(/^admin GET \/admin\/customers\/(\d+)$/);
    if (m) adminCustomers[m[1]] = value.data;
  }
  return {
    products: clone(R["admin GET /products?all"].data),
    productDetails,
    productReviews,
    categoriesTree: clone(R["public GET /categories"].data),
    categoriesFlat: clone(R["public GET /categories?flat=true"].data),
    adminOrderList: clone(R["admin GET /admin/orders"].data),
    adminOrders,
    myOrders,
    myOrderList: clone(R["customer GET /orders"].data),
    adminCustomerList: clone(R["admin GET /admin/customers"].data),
    adminCustomers,
    reviews: clone(R["admin GET /admin/reviews"].data),
    enquiries: [
      {
        id: 1,
        name: "Sample enquiry (demo)",
        phone: "+91 00000 00000",
        email: null,
        type: "Bulk / project order",
        message: "Need 20 BLDC ceiling fans for a new apartment block. Please share a quote.",
        status: "new",
        created_at: new Date().toISOString(),
      },
    ],
    coupons: withFirstOrderCoupon(clone(R["admin GET /coupons"].data)),
    addresses: clone(R["customer GET /customers/me/addresses"].data),
    profile: clone(snapshot.auth.customer.me.data),
    cart: [],
    wishlist: [],
    nextId: 1000,
    // IC Points ledger for the demo customer, seeded from their delivered orders.
    pointsLedger: clone(R["customer GET /orders"].data)
      .filter((o) => o.status === "delivered")
      .map((o, i) => ({
        id: 500 + i, order_id: o.id, order_number: o.order_number, type: "earned", note: "Earned on delivered order",
        points: Math.floor((Number(o.total) - Number(o.shipping_fee || 0)) / POINTS.rupeesPerPoint), created_at: o.updated_at,
      })),
  };
}

// The snapshot predates the FIRST100 offer; add it the way migration 007 does.
function withFirstOrderCoupon(coupons) {
  coupons = coupons.filter((c) => c.code !== "WELCOME50"); // removed from the store
  if (coupons.some((c) => c.code === "FIRST100")) return coupons;
  return [
    {
      id: 900, code: "FIRST100", type: "fixed", value: 100, min_order_amount: 1500, usage_limit: null,
      used_count: 0, starts_at: null, expires_at: null, is_active: 1, first_order_only: 1,
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    },
    ...coupons,
  ];
}

// Demo rule for "first order": the demo customer counts as new until they place
// an order in this demo (the sample order history from the snapshot is ignored).
const demoHasOrdered = () =>
  state.myOrderList.some((o) => String(o.order_number).startsWith("IC-DEMO") && !["cancelled", "refunded"].includes(o.status));

let state = load();

const pointsBalance = () => state.pointsLedger.reduce((n, e) => n + e.points, 0);
function addPoints(order, type, points, note) {
  state.pointsLedger.unshift({ id: ++state.nextId, order_id: order.id, order_number: order.order_number, type, points, note, created_at: now() });
}
/** Same rules as the backend's pointsModel.applyStatusChange (demo customer's orders only). */
function applyPointsForStatus(order, status) {
  if (!order || order.user_id !== state.profile.id) return;
  const has = (type) => state.pointsLedger.some((e) => e.order_id === order.id && e.type === type);
  if (status === "delivered" && !has("earned")) {
    const earned = Math.floor((Number(order.total) - Number(order.shipping_fee || 0)) / POINTS.rupeesPerPoint);
    if (earned > 0) {
      addPoints(order, "earned", earned, "Earned on delivered order");
      order.points_earned = earned;
    }
  }
  if (status === "cancelled" || status === "refunded") {
    if (Number(order.points_redeemed) > 0 && !has("refunded")) addPoints(order, "refunded", Number(order.points_redeemed), `Returned — order ${status}`);
    if (has("earned") && !has("reversed")) {
      const earned = state.pointsLedger.filter((e) => e.order_id === order.id && e.type === "earned").reduce((n, e) => n + e.points, 0);
      addPoints(order, "reversed", -earned, `Taken back — order ${status}`);
    }
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY));
    if (saved && saved.products) return saved;
  } catch {
    // fall through to a fresh copy
  }
  return initialState();
}
function save() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // storage full or unavailable — demo still works for this page view
  }
}
const newId = () => ++state.nextId;

export function resetDemo() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    // ignore
  }
  state = initialState();
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function roleFor(token) {
  if (token === "demo-admin") return "admin";
  if (token === "demo-customer") return "customer";
  return null;
}
function requireRole(ctx, role) {
  if (!ctx.role) throw new DemoError(401, "Please log in to continue.");
  if (role === "admin" && ctx.role !== "admin") throw new DemoError(403, "Admins only.");
}
const ok = (data, extra = {}) => ({ success: true, data, ...extra });
const effectivePrice = (p) => (p.sale_price != null ? Number(p.sale_price) : Number(p.price));
const findProductById = (id) => state.products.find((p) => p.id === Number(id));

function listProducts(query, ctx) {
  const isAdmin = ctx.role === "admin";
  const cats = query.get("category")?.split(",").filter(Boolean);
  const q = query.get("q")?.toLowerCase().trim();
  const min = query.has("minPrice") ? Number(query.get("minPrice")) : null;
  const max = query.has("maxPrice") ? Number(query.get("maxPrice")) : null;
  const publishedOnly = isAdmin ? query.get("publishedOnly") !== "false" : true;
  let rows = state.products.filter((p) => {
    if (publishedOnly && !p.is_published) return false;
    if (cats && !cats.includes(p.category_slug) && !cats.includes(p.subcategory_slug)) return false;
    if (q && !`${p.name} ${p.category_name} ${p.subcategory_name || ""}`.toLowerCase().includes(q)) return false;
    const price = effectivePrice(p);
    if (min != null && price < min) return false;
    if (max != null && price > max) return false;
    if (query.get("saleOnly") === "true" && !(p.sale_price != null && p.sale_price < p.price)) return false;
    if (query.get("newOnly") === "true" && !p.is_new) return false;
    if (query.get("bestSellersOnly") === "true" && !p.is_best_seller) return false;
    return true;
  });
  const sort = query.get("sort") || "newest";
  const sorters = {
    "price-asc": (a, b) => effectivePrice(a) - effectivePrice(b),
    "price-desc": (a, b) => effectivePrice(b) - effectivePrice(a),
    popularity: (a, b) => (b.review_count || 0) - (a.review_count || 0),
    newest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  };
  rows = [...rows].sort(sorters[sort] || sorters.newest);
  const page = Number(query.get("page")) || 1;
  const limit = Math.min(Number(query.get("limit")) || 12, 100);
  const total = rows.length;
  return {
    success: true,
    data: rows.slice((page - 1) * limit, page * limit),
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

function cartPayload() {
  const items = state.cart
    .map((line) => {
      const p = findProductById(line.product_id);
      if (!p) return null;
      return {
        id: line.id,
        product_id: p.id,
        quantity: line.quantity,
        selected_options: line.selected_options ?? null,
        created_at: line.created_at,
        slug: p.slug,
        name: p.name,
        price: p.price,
        sale_price: p.sale_price,
        stock: p.stock,
        category_slug: p.category_slug,
        category_name: p.category_name,
        category_icon: p.category_icon,
        category_accent: p.category_accent,
        image: p.image,
      };
    })
    .filter(Boolean);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + effectivePrice(i) * i.quantity, 0);
  return ok({ items, itemCount, subtotal });
}

function wishlistPayload() {
  return ok(
    state.wishlist
      .map((w) => {
        const p = findProductById(w.product_id);
        return p ? { ...p, id: w.id, product_id: p.id, created_at: w.created_at } : null;
      })
      .filter(Boolean)
  );
}

function validateCoupon(code, subtotal, ctx = {}) {
  const c = state.coupons.find((x) => x.code === String(code || "").toUpperCase());
  if (!c || !c.is_active) throw new DemoError(400, "Invalid coupon code.");
  if (c.first_order_only && ctx.role === "customer" && demoHasOrdered()) {
    throw new DemoError(400, "This offer is only valid on your first order.");
  }
  if (c.min_order_amount && subtotal < c.min_order_amount) {
    throw new DemoError(400, `This coupon needs a minimum order of ₹${c.min_order_amount}.`);
  }
  if (c.expires_at && new Date(c.expires_at) < new Date()) throw new DemoError(400, "This coupon has expired.");
  const discount = c.type === "percent" ? Math.round(subtotal * (c.value / 100)) : Number(c.value);
  return { code: c.code, type: c.type, value: c.value, discount };
}

function refreshDashboard() {
  const orders = state.adminOrderList;
  const counts = {};
  for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
  const base = clone(R["admin GET /admin/dashboard"].data);
  return {
    ...base,
    totalProducts: state.products.filter((p) => p.is_published).length,
    totalOrders: orders.length,
    totalRevenue: orders.filter((o) => o.payment_status === "paid").reduce((n, o) => n + Number(o.total), 0),
    ordersByStatus: Object.entries(counts).map(([status, count]) => ({ status, count })),
    recentOrders: [...orders]
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 5)
      .map((o) => ({
        id: o.id,
        order_number: o.order_number,
        status: o.status,
        payment_status: o.payment_status,
        total: o.total,
        created_at: o.created_at,
        customer_name: o.customer_name,
      })),
    lowStockProducts: state.products
      .filter((p) => p.is_published && p.stock <= 10)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 10)
      .map(({ id, slug, name, stock }) => ({ id, slug, name, stock })),
  };
}

function patchOrder(id, changes) {
  const detail = state.adminOrders[id];
  if (!detail) throw new DemoError(404, "Order not found.");
  Object.assign(detail, changes, { updated_at: now() });
  const row = state.adminOrderList.find((o) => o.id === Number(id));
  if (row) Object.assign(row, changes);
  if (state.myOrders[id]) Object.assign(state.myOrders[id], changes);
  const mine = state.myOrderList.find((o) => o.id === Number(id));
  if (mine) Object.assign(mine, changes);
  return detail;
}

// --------------------------------------------------------------------------
// Router
// --------------------------------------------------------------------------

async function route(method, path, body, ctx) {
  const url = new URL(path, "http://demo.local");
  const p = url.pathname.replace(/\/+$/, "") || "/";
  const q = url.searchParams;
  let m;

  // ---- auth ----
  if (method === "POST" && p === "/auth/login") {
    const email = String(body?.email || "").trim().toLowerCase();
    for (const role of ["admin", "customer"]) {
      if (email === DEMO_ACCOUNTS[role].email && body?.password === DEMO_ACCOUNTS[role].password) {
        return clone(snapshot.auth[role].login);
      }
    }
    throw new DemoError(401, "Invalid email or password. Use one of the demo logins shown at the top of the page.");
  }
  if (method === "POST" && p === "/auth/register") {
    throw new DemoError(403, "Sign-up is turned off in this demo. Use the demo customer login shown at the top of the page.");
  }
  if (method === "POST" && ["/auth/forgot-password", "/auth/reset-password", "/auth/change-password"].includes(p)) {
    throw new DemoError(403, "Password changes are turned off in this demo.");
  }
  if (method === "POST" && p === "/auth/logout") return ok(null, { message: "Logged out." });
  if (p === "/auth/2fa" || p.startsWith("/auth/2fa/")) {
    requireRole(ctx, "admin");
    if (method === "GET") return ok({ enabled: false });
    throw new DemoError(403, "Two-step login can't be turned on in this demo.");
  }

  // ---- PIN code lookup (demo knows Guwahati PINs only) ----
  if (method === "GET" && p.startsWith("/pincodes/")) {
    const pin = p.slice("/pincodes/".length);
    if (/^7810(?:[0-3]\d|40)$/.test(pin) && pin !== "781000") return ok({ pincode: pin, city: "Guwahati", state: "Assam" });
    throw new DemoError(404, "We couldn't find that PIN code. Please check it.");
  }

  // ---- store settings: delivery charges ----
  if (method === "GET" && p === "/settings/delivery") {
    return ok({ rules: clone(state.deliveryRules ?? [{ minAmount: 0, fee: 79 }, { minAmount: 999, fee: 0 }]) });
  }
  if (method === "PUT" && p === "/admin/settings/delivery") {
    requireRole(ctx, "admin");
    state.deliveryRules = clone(body.rules);
    save();
    return ok({ rules: clone(state.deliveryRules) });
  }

  // ---- enquiries ("Get in touch" form) ----
  if (method === "POST" && p === "/enquiries") {
    if (!body?.website) {
      state.enquiries ??= [];
      state.enquiries.unshift({
        id: newId(),
        name: String(body?.name || "").trim(),
        phone: String(body?.phone || "").trim(),
        email: body?.email || null,
        type: body?.type || "General question",
        message: body?.message || null,
        status: "new",
        created_at: new Date().toISOString(),
      });
      save();
    }
    return ok(null, { message: "Thanks! We'll contact you within working hours." });
  }
  if (method === "GET" && p === "/auth/me") {
    requireRole(ctx);
    return ctx.role === "admin" ? clone(snapshot.auth.admin.me) : ok(clone(state.profile));
  }

  // ---- catalog ----
  if (method === "GET" && p === "/categories") {
    return ok(clone(q.get("flat") === "true" ? state.categoriesFlat : state.categoriesTree));
  }
  if (method === "GET" && (m = p.match(/^\/categories\/([^/]+)$/))) {
    const rec = R[`public GET /categories/${m[1]}`];
    if (!rec) throw new DemoError(404, "Category not found.");
    return clone(rec);
  }
  if (method === "GET" && p === "/products") return listProducts(q, ctx);
  if (method === "GET" && (m = p.match(/^\/products\/([^/]+)\/reviews$/))) {
    return clone(state.productReviews[m[1]] || ok([]));
  }
  if (method === "GET" && (m = p.match(/^\/products\/([^/]+)$/))) {
    const detail = state.productDetails[m[1]];
    const row = state.products.find((x) => x.slug === m[1]);
    if (!detail || !row || (!row.is_published && ctx.role !== "admin")) throw new DemoError(404, "Product not found.");
    return ok({ ...clone(detail), ...clone(row), related: detail.related, reviews: detail.reviews });
  }
  if (method === "POST" && (m = p.match(/^\/products\/([^/]+)\/reviews$/))) {
    requireRole(ctx);
    throw new DemoError(403, "Writing reviews is turned off in this demo.");
  }

  // ---- coupons ----
  if (method === "GET" && p === "/coupons/validate") {
    return ok(validateCoupon(q.get("code"), Number(q.get("subtotal")) || 0, ctx));
  }

  // ---- cart ----
  if (p === "/cart" || p.startsWith("/cart/")) {
    requireRole(ctx);
    if (method === "GET" && p === "/cart") return cartPayload();
    if (method === "DELETE" && p === "/cart") {
      state.cart = [];
      save();
      return cartPayload();
    }
    if (method === "POST" && p === "/cart/items") {
      const product = findProductById(body.productId);
      if (!product) throw new DemoError(404, "Product not found.");
      const opts = body.selectedOptions && Object.keys(body.selectedOptions).length ? body.selectedOptions : null;
      const key = JSON.stringify(opts);
      const existing = state.cart.find((l) => l.product_id === product.id && JSON.stringify(l.selected_options ?? null) === key);
      if (existing) existing.quantity += Number(body.quantity) || 1;
      else state.cart.push({ id: newId(), product_id: product.id, quantity: Number(body.quantity) || 1, selected_options: opts, created_at: now() });
      save();
      return cartPayload();
    }
    if ((m = p.match(/^\/cart\/items\/(\d+)$/))) {
      const line = state.cart.find((l) => l.id === Number(m[1]));
      if (!line) throw new DemoError(404, "Cart item not found.");
      if (method === "PUT") line.quantity = Math.max(1, Number(body.quantity) || 1);
      if (method === "DELETE") state.cart = state.cart.filter((l) => l !== line);
      save();
      return cartPayload();
    }
  }

  // ---- wishlist ----
  if (p === "/wishlist" || p.startsWith("/wishlist/")) {
    requireRole(ctx);
    if (method === "GET") return wishlistPayload();
    if (method === "POST" && p === "/wishlist/items") {
      if (!state.wishlist.some((w) => w.product_id === Number(body.productId))) {
        state.wishlist.push({ id: newId(), product_id: Number(body.productId), created_at: now() });
        save();
      }
      return wishlistPayload();
    }
    if (method === "DELETE" && (m = p.match(/^\/wishlist\/items\/(\d+)$/))) {
      state.wishlist = state.wishlist.filter((w) => w.product_id !== Number(m[1]));
      save();
      return wishlistPayload();
    }
  }

  // ---- customer account ----
  if (p.startsWith("/customers/me")) {
    requireRole(ctx);
    if (method === "GET" && p === "/customers/me") return ok(clone(state.profile));
    if (method === "PUT" && p === "/customers/me") {
      Object.assign(state.profile, { name: body.name, phone: body.phone ?? state.profile.phone });
      save();
      return ok(clone(state.profile));
    }
    if (method === "GET" && p === "/customers/me/orders") return ok(clone(state.myOrderList));
    if (method === "GET" && p === "/customers/me/points") {
      return ok({ balance: pointsBalance(), rules: POINTS, history: clone(state.pointsLedger) });
    }
    if (method === "GET" && p === "/customers/me/addresses") return ok(clone(state.addresses));
    if (method === "POST" && p === "/customers/me/addresses") {
      const addr = toAddress(body, { id: newId(), user_id: state.profile.id, created_at: now() });
      if (addr.is_default) state.addresses.forEach((a) => (a.is_default = 0));
      state.addresses.push(addr);
      save();
      return ok(clone(addr));
    }
    if ((m = p.match(/^\/customers\/me\/addresses\/(\d+)$/))) {
      const idx = state.addresses.findIndex((a) => a.id === Number(m[1]));
      if (idx < 0) throw new DemoError(404, "Address not found.");
      if (method === "DELETE") state.addresses.splice(idx, 1);
      if (method === "PUT") {
        const addr = toAddress(body, state.addresses[idx]);
        if (addr.is_default) state.addresses.forEach((a) => (a.is_default = 0));
        state.addresses[idx] = addr;
      }
      save();
      return ok(method === "DELETE" ? null : clone(state.addresses[idx]));
    }
  }

  // ---- orders (customer) ----
  if (method === "GET" && p === "/orders") {
    requireRole(ctx);
    return ok(clone(state.myOrderList));
  }
  if (method === "GET" && (m = p.match(/^\/orders\/(\d+)$/))) {
    requireRole(ctx);
    const o = state.myOrders[m[1]];
    if (!o) throw new DemoError(404, "Order not found.");
    return ok(clone(o));
  }
  if (method === "POST" && p === "/orders") {
    requireRole(ctx);
    return ok(placeOrder(body));
  }
  if (method === "POST" && p === "/payments/razorpay/sync") {
    // Demo has no Razorpay: an online order just stays unpaid.
    requireRole(ctx);
    const o = state.myOrders[String(body.orderId)];
    if (!o) throw new DemoError(404, "Order not found.");
    return ok({ outcome: "pending", reason: null, order: clone(o) });
  }
  if (p.startsWith("/payments/")) {
    throw new DemoError(403, "Online payment is turned off in this demo. Choose Cash on Delivery to place a test order.");
  }

  // ---- admin ----
  if (p.startsWith("/admin/")) {
    requireRole(ctx, "admin");
    if (method === "GET" && p === "/admin/dashboard") return ok(refreshDashboard());
    if (method === "GET" && p === "/admin/orders") return ok(clone(state.adminOrderList));
    if ((m = p.match(/^\/admin\/orders\/(\d+)(\/[a-z-]+)?$/))) {
      const [, id, action] = m;
      if (method === "GET" && !action) {
        if (!state.adminOrders[id]) throw new DemoError(404, "Order not found.");
        return ok(clone(state.adminOrders[id]));
      }
      if (method === "PATCH" && action === "/status") {
        const updated = patchOrder(id, { status: body.status });
        applyPointsForStatus(updated, body.status);
        for (const copy of [state.myOrders[id]]) if (copy) copy.points_earned = updated.points_earned;
        return save(), ok(clone(updated));
      }
      if (method === "PATCH" && action === "/payment-status") {
        return save(), ok(clone(patchOrder(id, { payment_status: body.paymentStatus })));
      }
      if (method === "PATCH" && action === "/shipment") {
        const detail = state.adminOrders[id];
        const shipment = {
          ...(detail?.shipment || { id: newId(), order_id: Number(id), created_at: now() }),
          carrier: body.carrier ?? detail?.shipment?.carrier ?? null,
          tracking_number: body.trackingNumber ?? detail?.shipment?.tracking_number ?? null,
          status: body.status ?? detail?.shipment?.status ?? "pending",
          updated_at: now(),
        };
        const changes = { shipment };
        if (body.status === "shipped" || body.status === "delivered") changes.status = body.status;
        return save(), ok(clone(patchOrder(id, changes)));
      }
    }
    if (method === "GET" && p === "/admin/customers") return ok(clone(state.adminCustomerList));
    if ((m = p.match(/^\/admin\/customers\/(\d+)(\/status)?$/))) {
      const [, id, action] = m;
      const detail = state.adminCustomers[id];
      if (!detail) throw new DemoError(404, "Customer not found.");
      if (method === "GET" && !action) {
        const mine = Number(id) === state.profile.id;
        return ok({ ...clone(detail), points: { balance: mine ? pointsBalance() : 0, history: mine ? clone(state.pointsLedger) : [] } });
      }
      if (method === "PATCH" && action) {
        detail.status = body.status;
        const row = state.adminCustomerList.find((c) => c.id === Number(id));
        if (row) row.status = body.status;
        save();
        return ok(clone(detail));
      }
    }
    if (method === "GET" && p === "/admin/enquiries") {
      const s = q.get("status");
      const list = state.enquiries ?? [];
      return ok(clone(s ? list.filter((e) => e.status === s) : list));
    }
    if (method === "PATCH" && (m = p.match(/^\/admin\/enquiries\/(\d+)\/status$/))) {
      const e = (state.enquiries ?? []).find((x) => x.id === Number(m[1]));
      if (!e) throw new DemoError(404, "Enquiry not found.");
      e.status = body.status;
      save();
      return ok(clone(e));
    }
    if (method === "GET" && p === "/admin/reviews") {
      const s = q.get("status");
      return ok(clone(s ? state.reviews.filter((r) => r.status === s) : state.reviews));
    }
    if ((m = p.match(/^\/admin\/reviews\/(\d+)(\/status)?$/))) {
      const idx = state.reviews.findIndex((r) => r.id === Number(m[1]));
      if (idx < 0) throw new DemoError(404, "Review not found.");
      if (method === "DELETE") state.reviews.splice(idx, 1);
      else state.reviews[idx].status = body.status;
      save();
      return ok(method === "DELETE" ? null : clone(state.reviews[idx]));
    }
  }

  // ---- admin: products ----
  if (method === "POST" && p === "/products") {
    requireRole(ctx, "admin");
    return ok(saveProduct(null, body));
  }
  if ((m = p.match(/^\/products\/(\d+)(\/stock)?$/)) && method !== "GET") {
    requireRole(ctx, "admin");
    const product = findProductById(m[1]);
    if (!product) throw new DemoError(404, "Product not found.");
    if (method === "DELETE") {
      state.products = state.products.filter((x) => x !== product);
      save();
      return ok(null, { message: "Product deleted." });
    }
    if (method === "PATCH" && m[2]) {
      const delta = body.delta != null ? Number(body.delta) : null;
      product.stock = delta != null ? Math.max(0, product.stock + delta) : Number(body.stock ?? product.stock);
      save();
      return ok(clone(product));
    }
    if (method === "PUT") return ok(saveProduct(product, body));
  }

  // ---- admin: categories & coupons ----
  if ((p === "/categories" || /^\/categories\/\d+$/.test(p)) && method !== "GET") {
    requireRole(ctx, "admin");
    throw new DemoError(403, "Editing categories is turned off in this demo so the store menu stays intact.");
  }
  if (p === "/coupons" || /^\/coupons\/\d+$/.test(p)) {
    requireRole(ctx, "admin");
    if (method === "GET") return ok(clone(state.coupons));
    if (method === "DELETE") {
      state.coupons = state.coupons.filter((c) => c.id !== Number(p.split("/")[2]));
      save();
      return ok(null);
    }
    const fields = {
      code: String(body.code || "").toUpperCase(),
      type: body.type,
      value: Number(body.value),
      min_order_amount: body.minOrderAmount ?? null,
      usage_limit: body.usageLimit ?? null,
      starts_at: body.startsAt ?? null,
      expires_at: body.expiresAt ?? null,
      is_active: body.isActive === false ? 0 : 1,
      first_order_only: body.firstOrderOnly ? 1 : 0,
      updated_at: now(),
    };
    if (method === "POST") {
      const c = { id: newId(), used_count: 0, created_at: now(), ...fields };
      state.coupons.unshift(c);
      save();
      return ok(clone(c));
    }
    const c = state.coupons.find((x) => x.id === Number(p.split("/")[2]));
    if (!c) throw new DemoError(404, "Coupon not found.");
    Object.assign(c, fields);
    save();
    return ok(clone(c));
  }

  // ---- uploads ----
  if (p === "/uploads/unused") {
    requireRole(ctx, "admin");
    if (method === "GET") return clone(R["admin GET /uploads/unused"] || ok({ count: 0, bytes: 0 }));
    return ok({ deleted: 0 }, { message: "Nothing to clean up in the demo." });
  }

  throw new DemoError(404, `The demo doesn't cover ${method} ${p}.`);
}

function toAddress(body, base) {
  return {
    ...base,
    label: body.label ?? base.label ?? null,
    full_name: body.fullName,
    phone: body.phone,
    line1: body.line1,
    line2: body.line2 ?? null,
    city: body.city,
    state: body.state,
    postal_code: body.postalCode,
    country: body.country || "India",
    is_default: body.isDefault ? 1 : 0,
    updated_at: now(),
  };
}

function saveProduct(existing, body) {
  const category = state.categoriesFlat.find((c) => c.id === Number(body.categoryId ?? existing?.category_id));
  const sub = state.categoriesFlat.find((c) => c.id === Number(body.subcategoryId));
  const fields = {
    slug: body.slug ?? existing?.slug,
    name: body.name ?? existing?.name,
    description: body.description ?? existing?.description ?? null,
    price: body.price != null ? Number(body.price) : existing?.price,
    sale_price: body.salePrice != null && body.salePrice !== "" ? Number(body.salePrice) : null,
    stock: body.stock != null ? Number(body.stock) : existing?.stock ?? 0,
    is_published: body.isPublished === false ? 0 : 1,
    is_new: body.isNew ? 1 : 0,
    is_best_seller: body.isBestSeller ? 1 : 0,
    is_featured: body.isFeatured ? 1 : 0,
    category_id: category?.id ?? existing?.category_id,
    category_slug: category?.slug ?? existing?.category_slug,
    category_name: category?.name ?? existing?.category_name,
    subcategory_id: sub?.id ?? null,
    subcategory_slug: sub?.slug ?? null,
    subcategory_name: sub?.name ?? null,
    raw_price: body.price != null ? Number(body.price) : existing?.raw_price,
    updated_at: now(),
  };
  if (existing) {
    const oldSlug = existing.slug;
    Object.assign(existing, fields);
    if (oldSlug !== existing.slug) {
      state.productDetails[existing.slug] = state.productDetails[oldSlug];
      delete state.productDetails[oldSlug];
    }
    save();
    return clone(existing);
  }
  const product = {
    id: newId(),
    sku: null,
    rating: 0,
    review_count: 0,
    image: null,
    has_options: 0,
    variant_min_price: null,
    category_icon: category?.icon ?? null,
    category_accent: category?.accent_color ?? null,
    created_at: now(),
    ...fields,
  };
  state.products.unshift(product);
  state.productDetails[product.slug] = { ...product, images: [], options: [], specs: {}, related: [], reviews: [] };
  save();
  return clone(product);
}

function placeOrder(body) {
  const cart = cartPayload().data;
  if (!cart.items.length) throw new DemoError(422, "Your cart is empty.");
  // Online payment (Razorpay, the checkout default) can't run in the demo: the
  // order is still created with payment pending, and the payment step that
  // follows fails gracefully onto the order page.
  const provider = body.paymentProvider === "razorpay" ? "razorpay" : "cod";
  const addr = state.addresses.find((a) => a.id === Number(body.shippingAddressId));
  if (!addr) throw new DemoError(422, "Please choose a delivery address.");
  const discount = body.couponCode ? validateCoupon(body.couponCode, cart.subtotal, { role: "customer" }).discount : 0;
  let gstin = null;
  if (body.gstin) {
    gstin = String(body.gstin).toUpperCase();
    if (!/^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) throw new DemoError(422, "That GSTIN doesn't look right.");
    if (!String(body.gstBusinessName || "").trim()) throw new DemoError(422, "Enter the business name registered for this GSTIN.");
  }
  const shipping = cart.subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const payable = cart.subtotal - discount + shipping;
  const pointsRedeemed = Number(body.pointsToRedeem) || 0;
  if (pointsRedeemed) {
    const max = Math.max(0, Math.min(Math.floor((payable - 1) / 10) * 10, Math.floor(pointsBalance() / 10) * 10));
    if (pointsRedeemed < POINTS.minRedeem || pointsRedeemed % POINTS.redeemStep !== 0) {
      throw new DemoError(422, `IC Points can be used from ${POINTS.minRedeem} points, in multiples of ${POINTS.redeemStep}.`);
    }
    if (pointsRedeemed > max) throw new DemoError(422, `You can use up to ${max} IC Points on this order.`);
  }
  const id = newId();
  const created = now();
  const total = payable - pointsRedeemed;
  const order = {
    id,
    order_number: `IC-DEMO-${String(id).slice(-4)}`,
    user_id: state.profile.id,
    status: provider === "cod" ? "confirmed" : "pending_payment",
    payment_status: "pending",
    subtotal: cart.subtotal,
    discount,
    shipping_fee: shipping,
    total,
    coupon_code: body.couponCode || null,
    shipping_address_id: addr.id,
    billing_address_id: Number(body.billingAddressId) || addr.id,
    customer_notes: body.notes || null,
    gstin,
    gst_business_name: gstin ? String(body.gstBusinessName).trim() : null,
    points_redeemed: pointsRedeemed,
    points_earned: 0,
    created_at: created,
    updated_at: created,
    shipping_name: addr.full_name,
    shipping_line1: addr.line1,
    shipping_city: addr.city,
    shipping_state: addr.state,
    shipping_postal_code: addr.postal_code,
    customer_name: state.profile.name,
    customer_email: state.profile.email,
    items: cart.items.map((i, n) => ({
      id: id * 100 + n,
      order_id: id,
      product_id: i.product_id,
      product_name: i.name,
      unit_price: effectivePrice(i),
      quantity: i.quantity,
      selected_options: i.selected_options,
      line_total: effectivePrice(i) * i.quantity,
    })),
    shipment: null,
    payment: { id, provider, status: "pending", provider_payment_id: null, amount: total },
  };
  const LIST_KEYS = ["id", "order_number", "user_id", "status", "payment_status", "subtotal", "discount", "shipping_fee", "total", "coupon_code", "shipping_address_id", "billing_address_id", "customer_notes", "created_at", "updated_at", "customer_name", "customer_email"];
  const listRow = Object.fromEntries(LIST_KEYS.map((k) => [k, order[k]]));
  if (pointsRedeemed) addPoints(order, "redeemed", -pointsRedeemed, "Used on order");
  state.myOrders[id] = order;
  state.adminOrders[id] = clone(order);
  state.myOrderList.unshift(clone(listRow));
  state.adminOrderList.unshift(clone(listRow));
  for (const i of cart.items) {
    const p = findProductById(i.product_id);
    if (p) p.stock = Math.max(0, p.stock - i.quantity);
  }
  state.cart = [];
  save();
  return clone(order);
}

/** Drop-in replacement for apiFetch in demo builds. */
export async function demoFetch(path, { method = "GET", body, token } = {}) {
  await new Promise((r) => setTimeout(r, 120)); // feel like a network call
  try {
    return await route(method.toUpperCase(), path, body, { role: roleFor(token) });
  } catch (err) {
    if (err instanceof DemoError) throw err;
    console.error("[demo]", err);
    throw new DemoError(500, "Something went wrong in the demo.");
  }
}
