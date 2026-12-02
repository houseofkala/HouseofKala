// =========================================
// HOUSE OF KĀLA — PRODUCT & GENERAL INQUIRY MODAL
// =========================================
const INQUIRY_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxb9HENQoFBzznWJR2L-en0itaB0-1rfbVHwS23A4rneBd_txRtbex2eK5Bo6oqq-Wn/exec";

let savedScrollYBeforeInquiry = 0;

function getInquiryDom() {
  return {
    inquiryModalBackdrop: document.getElementById("inquiryModalBackdrop"),
    closeInquiryModalBtn: document.getElementById("closeInquiryModalBtn"),
    inquiryForm: document.getElementById("inquiryForm"),
    inquiryConfirmation: document.getElementById("inquiryConfirmation"),
    inquiryConfirmationText: document.getElementById("inquiryConfirmationText"),
    inquiryDoneBtn: document.getElementById("inquiryDoneBtn"),
    inquiryEyebrow: document.getElementById("inquiryEyebrow"),
    inquiryModalTitle: document.getElementById("inquiryModalTitle"),
    inquirySubtitle: document.getElementById("inquirySubtitle"),
    inquirySourceType: document.getElementById("inquirySourceType"),
    inquiryProductId: document.getElementById("inquiryProductId"),
    inquiryProductBrand: document.getElementById("inquiryProductBrand"),
    inquiryProductName: document.getElementById("inquiryProductName"),
    inquiryProductSpecs: document.getElementById("inquiryProductSpecs"),
    clientEmailInput: document.getElementById("clientEmail"),
    contactHandleInput: document.getElementById("contactHandle"),
    inquiryContactError: document.getElementById("inquiryContactError")
  };
}

function clearInquiryContactError() {
  const { inquiryContactError } = getInquiryDom();
  if (inquiryContactError) {
    inquiryContactError.textContent = "";
    inquiryContactError.style.display = "none";
  }
}

function showInquiryError(message) {
  const { inquiryContactError } = getInquiryDom();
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
  const dom = getInquiryDom();
  if (!dom.inquiryModalBackdrop) return;

  const isProduct = options.sourceType === "product" && options.productName;

  if (dom.inquiryForm) {
    dom.inquiryForm.reset();
    dom.inquiryForm.style.display = "flex";
  }
  clearInquiryContactError();
  if (dom.inquiryConfirmation) dom.inquiryConfirmation.style.display = "none";

  if (isProduct) {
    if (dom.inquirySourceType) dom.inquirySourceType.value = "product";
    if (dom.inquiryProductId) dom.inquiryProductId.value = options.productId ?? "";
    if (dom.inquiryProductBrand) dom.inquiryProductBrand.value = options.productBrand ?? "";
    if (dom.inquiryProductName) dom.inquiryProductName.value = options.productName ?? "";
    if (dom.inquiryProductSpecs) dom.inquiryProductSpecs.value = options.productSpecs ?? "";

    if (dom.inquiryEyebrow) dom.inquiryEyebrow.textContent = `${options.productBrand || "TIMEPIECE"} • PRODUCT INQUIRY`;
    if (dom.inquiryModalTitle) dom.inquiryModalTitle.textContent = options.productName;
    if (dom.inquirySubtitle) dom.inquirySubtitle.textContent = "Leave your details and we will reach out regarding this timepiece.";
  } else {
    if (dom.inquirySourceType) dom.inquirySourceType.value = "inquiry";
    if (dom.inquiryProductId) dom.inquiryProductId.value = "";
    if (dom.inquiryProductBrand) dom.inquiryProductBrand.value = "";
    if (dom.inquiryProductName) dom.inquiryProductName.value = "";
    if (dom.inquiryProductSpecs) dom.inquiryProductSpecs.value = "";

    if (dom.inquiryEyebrow) dom.inquiryEyebrow.textContent = "HOUSE OF KĀLA • INQUIRY";
    if (dom.inquiryModalTitle) dom.inquiryModalTitle.textContent = "Contact Us";
    if (dom.inquirySubtitle) dom.inquirySubtitle.textContent = "Share your details and preferred way to connect.";
  }

  const prodBackdrop = document.getElementById("productModalBackdrop");
  const productModalAlreadyOpen = prodBackdrop && prodBackdrop.classList.contains("open");

  if (!productModalAlreadyOpen && document.body.style.overflow !== "hidden") {
    savedScrollYBeforeInquiry = window.scrollY || 0;
    document.body.style.overflow = "hidden";
  }

  dom.inquiryModalBackdrop.classList.add("open");
  dom.inquiryModalBackdrop.setAttribute("aria-hidden", "false");
}

function closeInquiryModal() {
  const { inquiryModalBackdrop } = getInquiryDom();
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

function bindInquiryEvents() {
  const dom = getInquiryDom();

  if (dom.clientEmailInput && !dom.clientEmailInput.dataset.inquiryBound) {
    dom.clientEmailInput.dataset.inquiryBound = "true";
    dom.clientEmailInput.addEventListener("input", clearInquiryContactError);
  }

  if (dom.contactHandleInput && !dom.contactHandleInput.dataset.inquiryBound) {
    dom.contactHandleInput.dataset.inquiryBound = "true";
    dom.contactHandleInput.addEventListener("input", clearInquiryContactError);
  }

  if (dom.closeInquiryModalBtn && !dom.closeInquiryModalBtn.dataset.inquiryBound) {
    dom.closeInquiryModalBtn.dataset.inquiryBound = "true";
    dom.closeInquiryModalBtn.addEventListener("click", closeInquiryModal);
  }

  if (dom.inquiryDoneBtn && !dom.inquiryDoneBtn.dataset.inquiryBound) {
    dom.inquiryDoneBtn.dataset.inquiryBound = "true";
    dom.inquiryDoneBtn.addEventListener("click", closeInquiryModal);
  }

  if (dom.inquiryModalBackdrop && !dom.inquiryModalBackdrop.dataset.inquiryBound) {
    dom.inquiryModalBackdrop.dataset.inquiryBound = "true";
    dom.inquiryModalBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.inquiryModalBackdrop) {
        closeInquiryModal();
      }
    });
  }

  if (dom.inquiryForm && !dom.inquiryForm.dataset.inquiryBound) {
    dom.inquiryForm.dataset.inquiryBound = "true";
    const submitBtn = dom.inquiryForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : "Submit";

    dom.inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentDom = getInquiryDom();

      const emailVal = currentDom.clientEmailInput ? currentDom.clientEmailInput.value.trim() : "";
      const phoneVal = currentDom.contactHandleInput ? currentDom.contactHandleInput.value.trim() : "";

      if (!emailVal && !phoneVal) {
        showInquiryError("Please provide either an email address or a Phone / WhatsApp number.");
        if (currentDom.clientEmailInput) currentDom.clientEmailInput.focus();
        return;
      }

      clearInquiryContactError();

      const payload = {
        submittedAt: new Date().toISOString(),
        sourceType: currentDom.inquirySourceType ? currentDom.inquirySourceType.value : "inquiry",
        productId: currentDom.inquiryProductId ? currentDom.inquiryProductId.value : "",
        productBrand: currentDom.inquiryProductBrand ? currentDom.inquiryProductBrand.value : "",
        productName: currentDom.inquiryProductName ? currentDom.inquiryProductName.value : "",
        productSpecs: currentDom.inquiryProductSpecs ? currentDom.inquiryProductSpecs.value : "",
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
        if (currentDom.inquiryConfirmationText) {
          currentDom.inquiryConfirmationText.textContent =
            payload.sourceType === "product"
              ? `Thank you, ${payload.name}—we've logged your request for ${payload.productName} and will reach out via ${channel}.`
              : `Thank you, ${payload.name}—we've logged your inquiry and will reach out via ${channel}.`;
        }

        currentDom.inquiryForm.style.display = "none";
        if (currentDom.inquiryConfirmation) currentDom.inquiryConfirmation.style.display = "block";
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
}

if (!document.documentElement.dataset.inquiryEscBound) {
  document.documentElement.dataset.inquiryEscBound = "true";
  document.addEventListener("keydown", (e) => {
    const { inquiryModalBackdrop } = getInquiryDom();
    if (e.key === "Escape" && inquiryModalBackdrop && inquiryModalBackdrop.classList.contains("open")) {
      closeInquiryModal();
    }
  });
}

function handleUrlInquiryParam() {
  bindInquiryEvents();
  const params = new URLSearchParams(window.location.search);
  if (params.get("contact") === "inquiry") {
    openInquiryModal({ sourceType: "inquiry" });
  }
}

bindInquiryEvents();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", handleUrlInquiryParam);
} else {
  handleUrlInquiryParam();
}
