// =========================================
// HOUSE OF KĀLA — SHARED CART, STRAP & CURRENCY LOGIC
// Persists cart items in localStorage across
// index.html, cart.html, and checkout.html
// Automatically clears carts older than 2 hours
// =========================================

const HOK_CART_KEY = "house_of_kala_cart_v1";
const HOK_CART_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const HOK_CURRENCY_KEY = "house_of_kala_currency_v1";

// Strap options (update extraInr / extraUsd here when charging extra for straps)
const DROPDOWN_STRAP_OPTIONS = [
  { id: "black-woven-nylon", label: "Black Woven Nylon Strap", extraInr: 250, extraUsd: 5 },
  { id: "black-matte-fabric", label: "Black Matte Canvas / Fabric Strap", extraInr: 250, extraUsd: 5 },
  { id: "mustard-matte-fabric", label: "Mustard Matte Canvas / Fabric Strap", extraInr: 250, extraUsd: 5 },
  { id: "black-smooth-leather", label: "Smooth Black Leather Strap", extraInr: 250, extraUsd: 5 },
  { id: "brown-croc-leather", label: "Brown Croc-Embossed Leather Strap", extraInr: 250, extraUsd: 5 }
];

function escapeCartHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeCartAssetUrl(url) {
  const raw = String(url ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("./") || raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw;
  }
  return "";
}

// --- Currency Helpers (Default: INR) ---
function getHouseOfKalaCurrency() {
  try {
    const saved = localStorage.getItem(HOK_CURRENCY_KEY);
    return saved === "USD" ? "USD" : "INR";
  } catch (_) {
    return "INR";
  }
}

function syncCurrencyButtons() {
  const active = getHouseOfKalaCurrency();
  document.querySelectorAll(".currency-btn[data-currency]").forEach((btn) => {
    const isMatch = btn.dataset.currency === active;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
}

function setHouseOfKalaCurrency(nextCurrency) {
  const normalized = nextCurrency === "USD" ? "USD" : "INR";
  try {
    localStorage.setItem(HOK_CURRENCY_KEY, normalized);
  } catch (_) {}
  syncCurrencyButtons();
  window.dispatchEvent(new CustomEvent("hok:currencychange", { detail: { currency: normalized } }));
}

function formatSingleCurrency(inr, usd, currency = getHouseOfKalaCurrency()) {
  if (currency === "USD") {
    return `$${Number(usd || 0).toLocaleString("en-US")}`;
  }
  return `₹${Number(inr || 0).toLocaleString("en-IN")}`;
}

function formatDualCurrency(inr, usd) {
  return formatSingleCurrency(inr, usd, getHouseOfKalaCurrency());
}

// --- Helpers ---
function findWatch(watchId) {
  if (typeof watches === "undefined" || !Array.isArray(watches)) return null;
  return watches.find((w) => Number(w.id) === Number(watchId)) || null;
}

function getStock(watch) {
  if (!watch) return 0;
  return typeof watch.stock === "number" ? Math.max(0, watch.stock) : 1;
}

function isWatchUnavailable(watch) {
  if (!watch) return true;
  return Boolean(watch.soldOut) || getStock(watch) <= 0;
}

function isWatchUnavailableOrInCart(watch, cartItems = getHouseOfKalaCart()) {
  if (isWatchUnavailable(watch)) return true;
  return isWatchInCart(watch.id, cartItems);
}

// --- Strap Helpers ---
function watchHasSteelBracelet(watch) {
  if (!watch) return false;
  if (typeof watch.allowStrapSelection === "boolean") return !watch.allowStrapSelection;
  const strap = (watch.bracelet || "").toLowerCase();
  return strap.includes("steel") || strap.includes("link bracelet");
}

function getWatchStrapOptions(watch) {
  if (watch && Array.isArray(watch.strapOptions) && watch.strapOptions.length > 0) {
    return watch.strapOptions;
  }

  if (watchHasSteelBracelet(watch)) {
    return [
      {
        id: "original-steel",
        label: (watch && watch.bracelet) || "Stainless Steel Bracelet",
        extraInr: 0,
        extraUsd: 0
      }
    ];
  }

  const currentBracelet = (watch && watch.bracelet) || "";
  const picturedOption = {
    id: "pictured-strap",
    label: currentBracelet ? `${currentBracelet} (As Pictured)` : "Strap As Pictured",
    extraInr: 0,
    extraUsd: 0
  };

  const extraOptions = DROPDOWN_STRAP_OPTIONS.filter(
    (opt) => opt.label.toLowerCase() !== currentBracelet.toLowerCase()
  ).map((opt) => ({ ...opt }));

  return [picturedOption, ...extraOptions];
}

function getUnitPricesWithStrap(watch, strapOptionId) {
  const baseInr = Number(watch && watch.priceInr) || 0;
  const baseUsd = Number(watch && watch.priceUsd) || 0;
  const options = getWatchStrapOptions(watch);
  const chosen = options.find((opt) => opt.id === strapOptionId) || options[0];

  const extraInr = Number(chosen && chosen.extraInr) || 0;
  const extraUsd = Number(chosen && chosen.extraUsd) || 0;

  return {
    unitInr: baseInr + extraInr,
    unitUsd: baseUsd + extraUsd,
    extraInr,
    extraUsd,
    strapLabel: (chosen && chosen.label) || (watch && watch.bracelet) || "Standard Strap",
    strapId: (chosen && chosen.id) || "pictured-strap"
  };
}

function getLiveCartItemPricing(item) {
  const watch = findWatch(item.watchId);
  if (watch) {
    const strapId = item.strapId || "pictured-strap";
    const options = getWatchStrapOptions(watch);
    const matchedOption =
      options.find((o) => o.id === strapId) ||
      (item.strapLabel ? options.find((o) => o.label === item.strapLabel) : null);
    const resolvedStrapId = matchedOption ? matchedOption.id : strapId;
    const live = getUnitPricesWithStrap(watch, resolvedStrapId);
    return {
      brand: watch.brand || item.brand || "",
      name: watch.name || item.name || "",
      image: sanitizeCartAssetUrl((watch.images && watch.images[0]) || item.image || ""),
      strapLabel: matchedOption ? live.strapLabel : (item.strapLabel || live.strapLabel),
      extraInr: matchedOption ? live.extraInr : (Number(item.extraInr) || 0),
      extraUsd: matchedOption ? live.extraUsd : (Number(item.extraUsd) || 0),
      unitInr: matchedOption ? live.unitInr : ((Number(watch.priceInr) || 0) + (Number(item.extraInr) || 0)),
      unitUsd: matchedOption ? live.unitUsd : ((Number(watch.priceUsd) || 0) + (Number(item.extraUsd) || 0))
    };
  }

  return {
    brand: item.brand || "",
    name: item.name || "",
    image: sanitizeCartAssetUrl(item.image || ""),
    strapLabel: item.strapLabel || "Standard Strap",
    extraInr: Number(item.extraInr) || 0,
    extraUsd: Number(item.extraUsd) || 0,
    unitInr: Number(item.unitInr) || 0,
    unitUsd: Number(item.unitUsd) || 0
  };
}

// --- Cart Storage & State (With 2-Hour Expiration) ---
function saveHouseOfKalaCart(cartItems) {
  try {
    const items = Array.isArray(cartItems) ? cartItems : [];
    if (!items.length) {
      localStorage.removeItem(HOK_CART_KEY);
    } else {
      localStorage.setItem(
        HOK_CART_KEY,
        JSON.stringify({
          savedAt: Date.now(),
          items
        })
      );
    }
  } catch (_) {}
  syncCartCounters();
}

function getHouseOfKalaCart() {
  try {
    const raw = localStorage.getItem(HOK_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      saveHouseOfKalaCart(parsed);
      return parsed;
    }

    if (!parsed || !Array.isArray(parsed.items)) return [];
    const savedAt = Number(parsed.savedAt) || 0;

    if (!savedAt || Date.now() - savedAt > HOK_CART_TTL_MS) {
      localStorage.removeItem(HOK_CART_KEY);
      return [];
    }

    return parsed.items;
  } catch (_) {
    return [];
  }
}

function getCartTotalCount(cartItems = getHouseOfKalaCart()) {
  return cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
}

function getWatchQuantityInCart(watchId, cartItems = getHouseOfKalaCart()) {
  return cartItems
    .filter((item) => Number(item.watchId) === Number(watchId))
    .reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
}

function isWatchInCart(watchId, cartItems = getHouseOfKalaCart()) {
  return getWatchQuantityInCart(watchId, cartItems) > 0;
}

function getMaxWatchStock(watchId) {
  return getStock(findWatch(watchId));
}

function syncCartCounters() {
  const count = getCartTotalCount();
  const labelWithCount = count > 0 ? `Cart (${count})` : "Cart";
  const pillLabel = count > 0 ? `Cart • ${count}` : "Cart";

  const navCartLink = document.getElementById("navCartLink");
  const mobileCartPill = document.getElementById("mobileCartPill");
  const mobileMenuCartLink = document.getElementById("mobileMenuCartLink");

  if (navCartLink) navCartLink.textContent = labelWithCount;
  if (mobileCartPill) mobileCartPill.textContent = pillLabel;
  if (mobileMenuCartLink) mobileMenuCartLink.textContent = labelWithCount;
}

// --- Cart Actions ---
function addWatchToCart(watchId, quantity = 1, strapOptionId = null) {
  const watch = findWatch(watchId);
  if (!watch || watch.soldOut || (Number(watch.priceInr) || 0) <= 0) return false;

  const maxStock = getStock(watch);
  if (maxStock <= 0) return false;

  const cart = getHouseOfKalaCart();
  const qtyInCart = getWatchQuantityInCart(watch.id, cart);
  const remainingStock = Math.max(0, maxStock - qtyInCart);
  if (remainingStock <= 0) return false;

  const addQty = Math.min(remainingStock, Math.max(1, Number(quantity) || 1));
  const options = getWatchStrapOptions(watch);
  const pricing = getUnitPricesWithStrap(watch, strapOptionId || (options[0] && options[0].id));
  const lineKey = `${watch.id}::${pricing.strapId}`;

  const existing = cart.find((item) => item.lineKey === lineKey);
  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + addQty;
  } else {
    cart.push({
      lineKey,
      watchId: watch.id,
      brand: watch.brand,
      name: watch.name,
      image: sanitizeCartAssetUrl((watch.images && watch.images[0]) || ""),
      baseInr: Number(watch.priceInr) || 0,
      baseUsd: Number(watch.priceUsd) || 0,
      strapId: pricing.strapId,
      strapLabel: pricing.strapLabel,
      extraInr: pricing.extraInr,
      extraUsd: pricing.extraUsd,
      unitInr: pricing.unitInr,
      unitUsd: pricing.unitUsd,
      quantity: addQty
    });
  }

  saveHouseOfKalaCart(cart);
  return true;
}

function updateCartItemQuantity(lineKey, delta) {
  const cart = getHouseOfKalaCart();
  const idx = cart.findIndex((item) => item.lineKey === lineKey);
  if (idx === -1) return;

  const currentQty = Number(cart[idx].quantity) || 1;
  const maxStock = getMaxWatchStock(cart[idx].watchId);
  const totalWatchQty = getWatchQuantityInCart(cart[idx].watchId, cart);
  const nextQty = currentQty + delta;

  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else if (delta > 0) {
    if (maxStock <= 0 || totalWatchQty >= maxStock) return;
    const allowedAdd = Math.min(delta, maxStock - totalWatchQty);
    cart[idx].quantity = currentQty + allowedAdd;
  } else {
    cart[idx].quantity = nextQty;
  }

  saveHouseOfKalaCart(cart);
  renderCartPage();
}

function removeCartItem(lineKey) {
  saveHouseOfKalaCart(getHouseOfKalaCart().filter((item) => item.lineKey !== lineKey));
  renderCartPage();
}

function clearHouseOfKalaCart() {
  saveHouseOfKalaCart([]);
  renderCartPage();
}

// --- Cart Page Rendering ---
function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  const summaryPanel = document.getElementById("cartSummaryPanel");
  const summaryText = document.getElementById("cartItemSummary");
  const subtotalDisplay = document.getElementById("cartSubtotalDisplay");

  syncCartCounters();
  syncCurrencyButtons();
  if (!container) return;

  const cart = getHouseOfKalaCart();
  const totalCount = getCartTotalCount(cart);
  const currency = getHouseOfKalaCurrency();

  if (summaryText) {
    summaryText.textContent = `${totalCount} ${totalCount === 1 ? "item" : "items"} in cart`;
  }

  if (!cart.length) {
    if (summaryPanel) summaryPanel.style.display = "none";
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
        <p style="font-size: 1.65rem; margin-bottom: 14px;">Your cart is currently empty.</p>
        <a href="index.html#catalog" class="btn-primary">Explore Timepieces</a>
      </div>
    `;
    return;
  }

  if (summaryPanel) summaryPanel.style.display = "block";

  let totalInr = 0;
  let totalUsd = 0;

  container.innerHTML = cart
    .map((item) => {
      const live = getLiveCartItemPricing(item);
      const qty = Number(item.quantity) || 1;
      const lineInr = (Number(live.unitInr) || 0) * qty;
      const lineUsd = (Number(live.unitUsd) || 0) * qty;
      totalInr += lineInr;
      totalUsd += lineUsd;

      const extraAmount = currency === "USD" ? Number(live.extraUsd) || 0 : Number(live.extraInr) || 0;
      const strapNote =
        extraAmount > 0
          ? `${live.strapLabel} (+${formatSingleCurrency(live.extraInr, live.extraUsd, currency)})`
          : live.strapLabel;

      const maxStock = getMaxWatchStock(item.watchId);
      const totalWatchQty = getWatchQuantityInCart(item.watchId, cart);
      const canIncrease = maxStock > 1 && totalWatchQty < maxStock;
      const safeKey = encodeURIComponent(String(item.lineKey || ""));

      return `
        <article class="watch-card">
          <span class="card-eyebrow">${escapeCartHtml(live.brand)}</span>
          <div class="card-media-stage">
            <img src="${escapeCartHtml(live.image)}" alt="${escapeCartHtml(live.name)}" loading="lazy" />
          </div>
          <h3 class="card-title">${escapeCartHtml(live.name)}</h3>
          <p class="card-meta">Strap: ${escapeCartHtml(strapNote)} • Stock: ${maxStock}</p>
          <p class="card-price">${formatSingleCurrency(lineInr, lineUsd, currency)}</p>
          <div class="cart-item-actions">
            <div class="cart-qty-controls">
              <button type="button" class="btn-primary cart-qty-btn" data-action="dec" data-line-key="${safeKey}">−</button>
              <span class="cart-qty-value">${qty}</span>
              <button type="button" class="btn-primary cart-qty-btn" data-action="inc" data-line-key="${safeKey}" ${canIncrease ? "" : "disabled"}>+</button>
            </div>
            <button type="button" class="nav-link cart-remove-btn" data-action="remove" data-line-key="${safeKey}">
              Remove
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  if (!container.dataset.cartBound) {
    container.dataset.cartBound = "true";
    container.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-action][data-line-key]");
      if (!btn || btn.disabled) return;
      const lineKey = decodeURIComponent(btn.dataset.lineKey);
      if (btn.dataset.action === "dec") updateCartItemQuantity(lineKey, -1);
      if (btn.dataset.action === "inc") updateCartItemQuantity(lineKey, 1);
      if (btn.dataset.action === "remove") removeCartItem(lineKey);
    });
  }

  if (subtotalDisplay) {
    subtotalDisplay.textContent = formatSingleCurrency(totalInr, totalUsd, currency);
  }
}

function refreshCartState() {
  syncCurrencyButtons();
  syncCartCounters();
  renderCartPage();
}

window.addEventListener("hok:currencychange", refreshCartState);
window.addEventListener("hok:inventorysync", refreshCartState);
window.addEventListener("storage", (event) => {
  if (event.key === HOK_CURRENCY_KEY || event.key === HOK_CART_KEY) {
    refreshCartState();
  }
});

document.addEventListener("DOMContentLoaded", refreshCartState);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    refreshCartState();
  }
});
