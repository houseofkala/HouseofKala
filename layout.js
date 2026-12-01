// =========================================
// HOUSE OF KĀLA — SHARED LAYOUT SHELL
// Renders Header, Mega-Menu, Inquiry Modal & Footer
// =========================================
(function renderSharedLayout() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  const isHome = path === "" || path === "index.html";
  const isByo = path === "byo.html";
  const isHeritage = path === "heritage.html";
  const isCart = path === "cart.html";

  const BRANDS = [
    { value: "all", label: "All Watchmakers" },
    { value: "Citizen", label: "Citizen" },
    { value: "Enicar", label: "Enicar" },
    { value: "Favre-Leuba", label: "Favre-Leuba" },
    { value: "Henri Sandoz & Fils", label: "Henri Sandoz &amp; Fils" },
    { value: "HMT", label: "HMT (Hindustan Machine Tools)" },
    { value: "Hoga", label: "Hoga" },
    { value: "Orient", label: "Orient" },
    { value: "Seiko", label: "Seiko" }
  ];

  const headerMount = document.getElementById("siteHeaderMount");
  if (headerMount) {
    headerMount.outerHTML = `
      <header class="site-header" id="siteHeader">
        <div class="nav-container">
          <a href="index.html" class="brand-logo" ${isHome ? 'onclick="resetAllFilters()"' : ""}>
            <span class="devanagari">काल</span>
            <span class="brand-title">HOUSE OF KĀLA</span>
          </a>

          <nav class="main-nav" aria-label="Primary Navigation">
            <ul class="nav-list">
              <li class="nav-item has-megamenu" id="watchmakersTrigger">
                <button type="button" class="nav-link" aria-expanded="false" aria-controls="megaMenu">
                  Watchmakers <span class="chevron">▾</span>
                </button>
              </li>
              <li class="nav-item">
                <a href="byo.html" class="nav-link ${isByo ? "active" : ""}" ${isByo ? 'aria-current="page"' : ""}>Build Your Own</a>
              </li>
              <li class="nav-item">
                <a href="heritage.html" class="nav-link ${isHeritage ? "active" : ""}" ${isHeritage ? 'aria-current="page"' : ""}>Heritage</a>
              </li>
              <li class="nav-item">
                <button type="button" class="nav-link" onclick="openInquiryModal({ sourceType: 'inquiry' })">Contact</button>
              </li>
              <li class="nav-item">
                <a href="cart.html" class="nav-link cart-nav-link ${isCart ? "active" : ""}" ${isCart ? 'aria-current="page"' : ""} id="navCartLink">Cart</a>
              </li>
            </ul>
          </nav>

          <div class="nav-actions">
            ${
              isHome
                ? `<span class="active-brand-badge" id="activeBrandBadge" style="display: none;">
                    <span id="badgeText">All</span>
                    <button type="button" onclick="filterByBrand('all')" aria-label="Clear brand filter">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
                    </button>
                  </span>`
                : ""
            }
            <div class="currency-switch" role="group" aria-label="Currency selector">
              <button type="button" class="currency-btn is-active" data-currency="INR" onclick="setHouseOfKalaCurrency('INR')">₹ INR</button>
              <button type="button" class="currency-btn" data-currency="USD" onclick="setHouseOfKalaCurrency('USD')">$ USD</button>
            </div>
            <a href="cart.html" class="mobile-cart-pill" id="mobileCartPill" aria-label="View Cart">Cart</a>
            <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle Menu" aria-expanded="false" aria-controls="megaMenu">
              <span></span>
              <span></span>
            </button>
          </div>
        </div>

        <div class="mega-menu" id="megaMenu">
          <div class="mega-menu-inner">
            <div class="mega-col primary-col">
              <span class="mega-label">Explore Watchmakers</span>
              <ul class="mega-primary-list">
                ${BRANDS.map(
                  (b) => `<li><button type="button" onclick="selectBrandFromMenu('${b.value}')">${b.label}</button></li>`
                ).join("")}
              </ul>
            </div>

            <div class="mega-col mobile-pages-col">
              <span class="mega-label">Pages</span>
              <ul class="mega-page-list">
                <li><a href="cart.html" class="mega-page-link" id="mobileMenuCartLink" ${isCart ? 'aria-current="page"' : ""} onclick="closeMenu()">Cart</a></li>
                <li><a href="byo.html" class="mega-page-link" ${isByo ? 'aria-current="page"' : ""} onclick="closeMenu()">Build Your Own</a></li>
                <li><a href="heritage.html" class="mega-page-link" ${isHeritage ? 'aria-current="page"' : ""} onclick="closeMenu()">Heritage</a></li>
                <li><button type="button" class="mega-page-link" onclick="closeMenu(); openInquiryModal({ sourceType: 'inquiry' });">Contact</button></li>
              </ul>
            </div>
          </div>
        </div>
      </header>
      <div class="menu-backdrop" id="menuBackdrop"></div>
    `;
  }

  const inquiryMount = document.getElementById("inquiryModalMount");
  if (inquiryMount) {
    inquiryMount.outerHTML = `
      <div class="inquiry-modal-backdrop" id="inquiryModalBackdrop" aria-hidden="true">
        <div class="inquiry-modal-card" role="dialog" aria-modal="true" aria-labelledby="inquiryModalTitle">
          <div class="modal-top-bar">
            <button type="button" class="modal-close-btn" id="closeInquiryModalBtn" aria-label="Close contact form">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <span class="inquiry-eyebrow" id="inquiryEyebrow">HOUSE OF KĀLA</span>
          <h2 class="inquiry-title" id="inquiryModalTitle">Get in Touch</h2>
          <p class="inquiry-subtitle" id="inquirySubtitle">Share your details and preferred way to connect.</p>

          <form class="inquiry-form" id="inquiryForm">
            <input type="hidden" id="inquirySourceType" name="sourceType" value="inquiry" />
            <input type="hidden" id="inquiryProductId" name="productId" value="" />
            <input type="hidden" id="inquiryProductBrand" name="productBrand" value="" />
            <input type="hidden" id="inquiryProductName" name="productName" value="" />
            <input type="hidden" id="inquiryProductSpecs" name="productSpecs" value="" />

            <div class="inquiry-field">
              <label for="clientName">Name</label>
              <input type="text" id="clientName" name="name" required placeholder="Your full name" />
            </div>

            <div class="inquiry-field">
              <label for="clientEmail">Email</label>
              <input type="email" id="clientEmail" name="email" placeholder="you@example.com" />
            </div>

            <div class="inquiry-field">
              <label for="preferredContact">Preferred Method of Contact</label>
              <select id="preferredContact" name="preferredContact" required>
                <option value="Email">Email</option>
                <option value="Phone Call">Phone Call</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>

            <div class="inquiry-field">
              <label for="contactHandle">Phone / WhatsApp Number</label>
              <input type="tel" id="contactHandle" name="phone" placeholder="+91 98765 43210" />
            </div>

            <div class="inquiry-field">
              <label for="clientMessage">Note or Question (Optional)</label>
              <textarea id="clientMessage" name="message" placeholder="Anything else you'd like to share..."></textarea>
            </div>

            <p class="inquiry-error" id="inquiryContactError" role="alert" style="display: none;"></p>

            <button type="submit" class="btn-primary inquiry-submit-btn">Send Inquiry</button>
          </form>

          <div class="inquiry-confirmation" id="inquiryConfirmation" style="display: none;">
            <h3>Inquiry Noted</h3>
            <p id="inquiryConfirmationText">Thank you—we have captured your request and will reach out via your preferred channel.</p>
            <button type="button" class="btn-primary" id="inquiryDoneBtn">Done</button>
          </div>
        </div>
      </div>
    `;
  }

  const footerMount = document.getElementById("siteFooterMount");
  if (footerMount) {
    footerMount.outerHTML = `
      <footer class="site-footer" id="heritage">
        <div class="footer-inner">
          <div class="footer-brand">
            <span class="devanagari">काल</span>
            <h3>HOUSE OF KĀLA</h3>
            <p>Preserving mechanical heritage in India &amp; beyond.</p>
          </div>
          <div class="footer-note">
            <p>&copy; 2026 House of Kāla. Every timepiece authenticated &amp; serviced.</p>
          </div>
        </div>
      </footer>
    `;
  }
})();
