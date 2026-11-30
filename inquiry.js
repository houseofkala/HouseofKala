// =========================================
// HOUSE OF KĀLA — PRODUCT & GENERAL INQUIRY MODAL
// =========================================
const INQUIRY_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxb9HENQoFBzznWJR2L-en0itaB0-1rfbVHwS23A4rneBd_txRtbex2eK5Bo6oqq-Wn/exec";

const inquiryModalBackdrop = document.getElementById("inquiryModalBackdrop");
const closeInquiryModalBtn = document.getElementById("closeInquiryModalBtn");
const inquiryForm = document.getElementById("inquiryForm");
const inquiryConfirmation = document.getElementById("inquiryConfirmation");
const inquiryConfirmationText = document.getElementById("inquiryConfirmationText");
const inquiryDoneBtn = document.getElementById("inquiryDoneBtn");

const inquiryEyebrow = document.getElementById("inquiryEyebrow");
const inquiryModalTitle = document.getElementById("inquiryModalTitle");
const inquirySubtitle = document.getElementById("inquirySubtitle");

const inquirySourceType = document.getElementById("inquirySourceType");
const inquiryProductId = document.getElementById("inquiryProductId");
const inquiryProductBrand = document.getElementById("inquiryProductBrand");
const inquiryProductName = document.getElementById("inquiryProductName");
const inquiryProductSpecs = document.getElementById("inquiryProductSpecs");

const clientEmailInput = document.getElementById("clientEmail");
const contactHandleInput = document.getElementById("contactHandle");
const inquiryContactError = document.getElementById("inquiryContactError");

let savedScrollYBeforeInquiry = 0;

// Lightweight mobile menu support for subpages (byo.html, heritage.html) where script.js isn't loaded
(function ensureSubpageMobileMenu() {
  if (typeof openMenu === "function" && typeof closeMenu === "function") return;

  const header = document.getElementById("siteHeader");
  const menuBtn = document.getElementById("mobileMenuBtn");
  const backdrop = document.getElementById("menuBackdrop");
  if (!header || !menuBtn) return;

  window.openMenu = function () {
    header.classList.add("menu-open");
    if (backdrop) backdrop.classList.add("active");
    menuBtn.setAttribute("aria-expanded", "true");
  };

  window.closeMenu = function () {
    header.classList.remove("menu-open");
    if (backdrop) backdrop.classList.remove("active");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  menuBtn.addEventListener("click", () => {
    header.classList.contains("menu-open") ? window.closeMenu() : window.openMenu();
  });

  if (backdrop) {
    backdrop.addEventListener("click", window.closeMenu);
  }
})();

function clearInquiryContactError() {
  if (inquiryContactError) {
    inquiryContactError.textContent = "";
    inquiryContactError.style.display = "none";
  }
}

function showInquiryError(message) {
  if (!inquiryContactError) return;
  inquiryContactError.textContent = message;
  inquiryContactError.style.display = "block";
}

function buildWatchSpecSummary(watch) {
  const priceSummary =
    typeof formatWatchPrice === "function"
      ? formatWatchPrice(watch)
      : typeof formatSingleCurrency === "function"
      ? formatSingleCurrency(watch.priceInr, watch.priceUsd)
      : `₹${watch.priceInr}`;

  return [
    `Brand: ${watch.brand}`,
    `Model: ${watch.name}`,
    `Era: ${watch.year}`,
    `Movement: ${watch.movement}`,
    `Caliber: ${watch.caliber}`,
    `Case: ${watch.caseSize}`,
    `Strap: ${watch.bracelet}`,
    `Grade: ${watch.condition}`,
    `Price: ${priceSummary}`
  ].join(" | ");
}

function openInquiryModalForProduct(watchId) {
  if (typeof watches === "undefined") return;
  const watch = watches.find((w) => Number(w.id) === Number(watchId));
  if (!watch) return;

  openInquiryModal({
    sourceType: "product",
    productId: watch.id,
    productBrand: watch.brand,
    productName: watch.name,
    productSpecs: buildWatchSpecSummary(watch)
  });
}

function openInquiryModal(options = {}) {
  if (!inquiryModalBackdrop) return;

  const isProduct = options.sourceType === "product" && options.productName;

  inquiryForm.reset();
  clearInquiryContactError();
  inquiryForm.style.display = "flex";
  inquiryConfirmation.style.display = "none";

  if (isProduct) {
    inquirySourceType.value = "product";
    inquiryProductId.value = options.productId ?? "";
    inquiryProductBrand.value = options.productBrand ?? "";
    inquiryProductName.value = options.productName ?? "";
    inquiryProductSpecs.value = options.productSpecs ?? "";

    inquiryEyebrow.textContent = `${options.productBrand || "TIMEPIECE"} • PRODUCT INQUIRY`;
    inquiryModalTitle.textContent = options.productName;
    inquirySubtitle.textContent = "Leave your details and we will reach out regarding this timepiece.";
  } else {
    inquirySourceType.value = "inquiry";
    inquiryProductId.value = "";
    inquiryProductBrand.value = "";
    inquiryProductName.value = "";
    inquiryProductSpecs.value = "";

    inquiryEyebrow.textContent = "HOUSE OF KĀLA • INQUIRY";
    inquiryModalTitle.textContent = "Contact Us";
    inquirySubtitle.textContent = "Share your details and preferred way to connect.";
  }

  const prodBackdrop = document.getElementById("productModalBackdrop");
  const productModalAlreadyOpen = prodBackdrop && prodBackdrop.classList.contains("open");

  if (!productModalAlreadyOpen && document.body.style.overflow !== "hidden") {
    savedScrollYBeforeInquiry = window.scrollY || 0;
    document.body.style.overflow = "hidden";
  }

  inquiryModalBackdrop.classList.add("open");
  inquiryModalBackdrop.setAttribute("aria-hidden", "false");
}

function closeInquiryModal() {
  if (!inquiryModalBackdrop) return;
  clearInquiryContactError();
  inquiryModalBackdrop.classList.remove("open");
  inquiryModalBackdrop.setAttribute("aria-hidden", "true");
  const prodBackdrop = document.getElementById("productModalBackdrop");
  const productModalStillOpen = prodBackdrop && prodBackdrop.classList.contains("open");
  if (!productModalStillOpen) {
    document.body.style.overflow = "";
    if (savedScrollYBeforeInquiry > 0) {
      window.scrollTo(0, savedScrollYBeforeInquiry);
      savedScrollYBeforeInquiry = 0;
    }
  }
}

async function sendInquiryToGoogleSheet(payload) {
  await fetch(INQUIRY_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(payload)
  });
}

if (clientEmailInput && !clientEmailInput.dataset.inquiryBound) {
  clientEmailInput.dataset.inquiryBound = "true";
  clientEmailInput.addEventListener("input", clearInquiryContactError);
}

if (contactHandleInput && !contactHandleInput.dataset.inquiryBound) {
  contactHandleInput.dataset.inquiryBound = "true";
  contactHandleInput.addEventListener("input", clearInquiryContactError);
}

if (closeInquiryModalBtn && !closeInquiryModalBtn.dataset.inquiryBound) {
  closeInquiryModalBtn.dataset.inquiryBound = "true";
  closeInquiryModalBtn.addEventListener("click", closeInquiryModal);
}

if (inquiryDoneBtn && !inquiryDoneBtn.dataset.inquiryBound) {
  inquiryDoneBtn.dataset.inquiryBound = "true";
  inquiryDoneBtn.addEventListener("click", closeInquiryModal);
}

if (inquiryModalBackdrop && !inquiryModalBackdrop.dataset.inquiryBound) {
  inquiryModalBackdrop.dataset.inquiryBound = "true";
  inquiryModalBackdrop.addEventListener("click", (e) => {
    if (e.target === inquiryModalBackdrop) {
      closeInquiryModal();
    }
  });
}

if (!document.documentElement.dataset.inquiryEscBound) {
  document.documentElement.dataset.inquiryEscBound = "true";
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && inquiryModalBackdrop && inquiryModalBackdrop.classList.contains("open")) {
      closeInquiryModal();
    }
  });
}

if (inquiryForm && !inquiryForm.dataset.inquiryBound) {
  inquiryForm.dataset.inquiryBound = "true";
  const submitBtn = inquiryForm.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn ? submitBtn.textContent : "Submit";

  inquiryForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailVal = clientEmailInput ? clientEmailInput.value.trim() : "";
    const phoneVal = contactHandleInput ? contactHandleInput.value.trim() : "";

    if (!emailVal && !phoneVal) {
      showInquiryError("Please provide either an email address or a Phone / WhatsApp number.");
      if (clientEmailInput) clientEmailInput.focus();
      return;
    }

    clearInquiryContactError();

    const payload = {
      submittedAt: new Date().toISOString(),
      sourceType: inquirySourceType ? inquirySourceType.value : "inquiry",
      productId: inquiryProductId ? inquiryProductId.value : "",
      productBrand: inquiryProductBrand ? inquiryProductBrand.value : "",
      productName: inquiryProductName ? inquiryProductName.value : "",
      productSpecs: inquiryProductSpecs ? inquiryProductSpecs.value : "",
      name: document.getElementById("clientName")?.value.trim() || "",
      email: emailVal,
      preferredContact: document.getElementById("preferredContact")?.value || "",
      phone: phoneVal,
      message: document.getElementById("clientMessage")?.value.trim() || ""
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      await sendInquiryToGoogleSheet(payload);

      if (typeof window.onHouseOfKalaInquirySubmit === "function") {
        await window.onHouseOfKalaInquirySubmit(payload);
      }

      const channel = payload.preferredContact || "your preferred channel";
      inquiryConfirmationText.textContent =
        payload.sourceType === "product"
          ? `Thank you, ${payload.name}—we've logged your request for ${payload.productName} and will reach out via ${channel}.`
          : `Thank you, ${payload.name}—we've logged your inquiry and will reach out via ${channel}.`;

      inquiryForm.style.display = "none";
      inquiryConfirmation.style.display = "block";
    } catch (err) {
      console.error("House of Kāla inquiry submission error:", err);
      showInquiryError("Something went wrong while sending your inquiry. Please try again.");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

// Auto-open general inquiry modal if navigated from another page with ?contact=inquiry
function handleUrlInquiryParam() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("contact") === "inquiry") {
    openInquiryModal({ sourceType: "inquiry" });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", handleUrlInquiryParam);
} else {
  handleUrlInquiryParam();
}
