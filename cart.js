// =========================================
// HOUSE OF KĀLA — SHARED CART & STRAP LOGIC
// Persists cart items in localStorage across
// index.html, cart.html, and checkout.html
// Automatically clears carts older than 2 hours
// =========================================

const HOK_CART_KEY = "house_of_kala_cart_v1";
const HOK_CART_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

// Strap options (update extraInr / extraUsd here when charging extra for straps)
const DROPDOWN_STRAP_OPTIONS = [
  { id: "black-woven-nylon", label: "Black Woven Nylon Strap", extraInr: 0, extraUsd: 0 },
  { id: "black-matte-fabric", label: "Black Matte Canvas / Fabric Strap", extraInr: 0, extraUsd: 0 },
  { id: "black-smooth-leather", label: "Smooth Black Leather Strap", extraInr: 0, extraUsd: 0 },
  { id: "brown-croc-leather", label: "Brown Croc-Embossed Leather Strap", extraInr: 0, extraUsd: 0 }
];

// --- Helpers ---
function findWatch(watchId) {
  if (typeof watches === "undefined") return null;
  return watches.find((w) => Number(w.id) === Number(watchId)) || null;
}

function getStock(watch) {
  if (!watch) return 0;
  return typeof watch.stock === "number" ? Math.max(0, watch.stock) : 1;
}

function formatDualCurrency(inr, usd) {
  return `₹${Number(inr || 0).toLocaleString("en-IN")} • $${Number(usd || 0).toLocaleString("en-US")}`;
}

// Sold out ONLY comes from inventory/CSV data, never from items in a cart
function isWatchUnavailableOrInCart(watch) {
  if (!watch) return true;
  return Boolean(watch.soldOut) || getStock(watch) <= 0;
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
  const baseInr = Number(watch.priceInr) || 0;
  const baseUsd = Number(watch.priceUsd) || 0;
  const options = getWatchStrapOptions(watch);
  const chosen = options.find((opt) => opt.id === strapOptionId) || options[0];

  const extraInr = Number(chosen && chosen.extraInr) || 0;
  const extraUsd = Number(chosen && chosen.extraUsd) || 0;

  return {
    unitInr: baseInr + extraInr,
    unitUsd: baseUsd + extraUsd,
    extraInr,
    extraUsd,
    strapLabel: (chosen && chosen.label) || watch.bracelet || "Standard Strap",
    strapId: (chosen && chosen.id) || "pictured-strap"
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

    // Migrate legacy array format seamlessly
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

function isWatchInCart(watchId, cartItems = getHouseOfKalaCart()) {
  return cartItems.some((item) => Number(item.watchId) === Number(watchId));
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
  const qtyInCart = cart
    .filter((item) => Number(item.watchId) === Number(watch.id))
    .reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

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
      image: (watch.images && watch.images[0]) || "",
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
  const nextQty = currentQty + delta;

  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else if (delta > 0 && maxStock <= 0) {
    return;
  } else {
    cart[idx].quantity = maxStock > 0 ? Math.min(maxStock, nextQty) : nextQty;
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
  if (!container) return;

  const cart = getHouseOfKalaCart();
  const totalCount = getCartTotalCount(cart);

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
      const qty = Number(item.quantity) || 1;
      const lineInr = (Number(item.unitInr) || 0) * qty;
      const lineUsd = (Number(item.unitUsd) || 0) * qty;
      totalInr += lineInr;
      totalUsd += lineUsd;

      const hasExtra = (Number(item.extraInr) || 0) > 0 || (Number(item.extraUsd) || 0) > 0;
      const strapNote = hasExtra
        ? `${item.strapLabel} (+${formatDualCurrency(item.extraInr, item.extraUsd)})`
        : item.strapLabel;

      const maxStock = getMaxWatchStock(item.watchId);
      const canIncrease = maxStock > 1 && qty < maxStock;

      return `
        <article class="watch-card">
          <span class="card-eyebrow">${item.brand}</span>
          <div class="card-media-stage">
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
          </div>
          <h3 class="card-title">${item.name}</h3>
          <p class="card-meta">Strap: ${strapNote} • CSV Stock: ${maxStock}</p>
          <p class="card-price">${formatDualCurrency(lineInr, lineUsd)}</p>
          <div class="cart-item-actions">
            <div class="cart-qty-controls">
              <button type="button" class="btn-primary cart-qty-btn" data-action="dec" data-line-key="${encodeURIComponent(item.lineKey)}">−</button>
              <span class="cart-qty-value">${qty}</span>
              <button type="button" class="btn-primary cart-qty-btn" data-action="inc" data-line-key="${encodeURIComponent(item.lineKey)}" ${canIncrease ? "" : "disabled"}>+</button>
            </div>
            <button type="button" class="nav-link cart-remove-btn" data-action="remove" data-line-key="${encodeURIComponent(item.lineKey)}">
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
    subtotalDisplay.textContent = formatDualCurrency(totalInr, totalUsd);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  syncCartCounters();
  renderCartPage();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncCartCounters();
    renderCartPage();
  }
});
