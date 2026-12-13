/**
 * ==========================================================================
 * AY SE — Checkout, Payment Wallets, Account Sync & WhatsApp Order (checkout.html)
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var DATA = global.AYSE_DATA;

  function initCheckoutPage() {
    var root = document.getElementById("checkout-page-root");
    if (!root) return;

    var UI = global.AYSE_UI;
    var CART = global.AYSE_CART;
    var AUTH = global.AYSE_AUTH;

    var emptyStateEl = document.getElementById("checkout-empty-state");
    var layoutEl = document.getElementById("checkout-layout");
    var itemsListEl = document.getElementById("checkout-items-list");
    var totalCountEl = document.getElementById("checkout-total-count");
    var totalAmountEl = document.getElementById("checkout-total-amount");
    var formEl = document.getElementById("checkout-form");
    var summarySection = document.getElementById("checkout-summary-section");
    var previewEl = document.getElementById("checkout-message-preview");
    var sendWaBtn = document.getElementById("checkout-send-whatsapp-btn");
    var copyBtn = document.getElementById("checkout-copy-btn");
    var clearAfterBtn = document.getElementById("checkout-clear-cart-btn");
    var waConfigWarning = document.getElementById("checkout-wa-config-warning");
    var accountPromptEl = document.getElementById("checkout-account-prompt");
    var paymentSelector = UI.initPaymentSelector("checkout-payment-options", "checkout-payment-info", "checkout-payment-method");

    var latestOrderMessage = "";

    function updateAccountBannerAndPrefill() {
      var user = AUTH ? AUTH.getCurrentUser() : null;
      if (accountPromptEl) {
        if (user) {
          accountPromptEl.className = "notice-box notice-whatsapp";
          accountPromptEl.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
            '<span>مسجل الدخول باسم <strong>' + UI.escapeHtml(user.name) + '</strong> — سيتم حفظ هذا الطلب تلقائياً في سجل طلباتك.</span>';
        } else {
          accountPromptEl.className = "notice-box notice-warning";
          accountPromptEl.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
            '<span><a href="login.html?redirect=checkout.html" style="text-decoration:underline;font-weight:800;">سجّلي الدخول</a> أو <a href="register.html?redirect=checkout.html" style="text-decoration:underline;font-weight:800;">أنشئي حساباً جديداً</a> لمتابعة موافقة الأدمن على طلبك من حسابك.</span>';
        }
      }

      if (UI.prefillCustomerFields) {
        UI.prefillCustomerFields({
          name: "checkout-name",
          phone: "checkout-phone",
          address: "checkout-address"
        });
      }
    }

    function renderCheckoutItems() {
      var items = CART.getCart();

      if (!items.length) {
        if (emptyStateEl) emptyStateEl.hidden = false;
        if (layoutEl) layoutEl.hidden = true;
        return;
      }

      if (emptyStateEl) emptyStateEl.hidden = true;
      if (layoutEl) layoutEl.hidden = false;

      itemsListEl.innerHTML = items.map(function (entry) {
        var p = entry.product;
        var lineTotal = p.price * entry.quantity;
        var colorMeta = entry.color ? " • اللون: " + UI.escapeHtml(entry.color) : "";
        return (
          '<div class="checkout-item-row">' +
            '<div class="checkout-item-left">' +
              '<img src="' + UI.escapeHtml(p.image) + '" alt="' + UI.escapeHtml(p.name) + '">' +
              "<div>" +
                '<div class="checkout-item-name">' + UI.escapeHtml(p.name) + "</div>" +
                '<div class="checkout-item-meta">الكمية: ' + entry.quantity + " × " + DATA.formatPrice(p.price) + colorMeta + "</div>" +
              "</div>" +
            "</div>" +
            '<div class="checkout-item-total">' + DATA.formatPrice(lineTotal) + "</div>" +
          "</div>"
        );
      }).join("");

      if (totalCountEl) {
        totalCountEl.textContent = CART.getCartCount() + " قطعة";
      }
      if (totalAmountEl) {
        totalAmountEl.textContent = DATA.formatPrice(CART.getCartSubtotal());
      }
    }

    function buildCheckoutMessage(orderId, customer, items, payment) {
      var grandTotal = items.reduce(function (sum, item) {
        return sum + item.product.price * item.quantity;
      }, 0);

      var paymentLine = "• طريقة الدفع: " + payment.label;
      if (payment.walletNumber) {
        paymentLine += " (محفظة المتجر: " + payment.walletNumber + ")";
      }

      var lines = [
        "طلب كروشيه جديد #" + orderId + " — متجر " + DATA.SITE_CONFIG.brandName,
        "===============================",
        "بيانات العميل:",
        "• الاسم الكامل: " + customer.name,
        "• رقم الهاتف: " + customer.phone,
        "• عنوان التوصيل: " + customer.address,
        paymentLine
      ];

      if (payment.transferRef) {
        lines.push("• رقم المحوّل منه / كود العملية: " + payment.transferRef);
      }

      lines.push("• ملاحظات الطلب: " + (customer.notes || "لا توجد ملاحظات"));
      lines.push("");
      lines.push("تفاصيل منتجات الكروشيه:");

      items.forEach(function (item, idx) {
        var lineTotal = item.product.price * item.quantity;
        var colorTxt = item.color ? " | اللون: " + item.color : "";
        lines.push(
          (idx + 1) + ") " + item.product.name +
          colorTxt +
          " | الكمية: " + item.quantity +
          " | سعر القطعة: " + DATA.formatPrice(item.product.price) +
          " | الإجمالي: " + DATA.formatPrice(lineTotal)
        );
      });

      lines.push("");
      lines.push("المبلغ الإجمالي المطلوب: " + DATA.formatPrice(grandTotal));
      lines.push("===============================");
      lines.push("تم تسجيل الطلب عبر موقع " + DATA.SITE_CONFIG.brandName + ".");

      return lines.join("\n");
    }

    formEl.addEventListener("submit", function (event) {
      event.preventDefault();

      var items = CART.getCart();
      if (!items.length) {
        renderCheckoutItems();
        UI.showToast("عربة التسوق فارغة حالياً.", "error");
        return;
      }

      var validation = UI.validateCustomerFields({
        name: "checkout-name",
        phone: "checkout-phone",
        address: "checkout-address",
        notes: "checkout-notes"
      });

      if (!validation.isValid) {
        UI.showToast("يرجى إكمال بيانات التوصيل المطلوبة بشكل صحيح.", "error");
        return;
      }

      var payment = paymentSelector.getSelectedMethod();
      var total = CART.getCartSubtotal();
      var savedOrder = AUTH
        ? AUTH.createOrder({
            type: "order",
            customer: validation.values,
            items: items,
            payment: payment,
            total: total
          })
        : { id: "AYSE-" + String(Date.now()).slice(-6) };

      latestOrderMessage = buildCheckoutMessage(savedOrder.id, validation.values, items, payment);
      previewEl.textContent = latestOrderMessage;
      summarySection.hidden = false;

      if (waConfigWarning) {
        waConfigWarning.hidden = UI.isWhatsAppConfigured();
      }

      summarySection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (UI.isWhatsAppConfigured()) {
        window.open(UI.buildWhatsAppUrl(latestOrderMessage), "_blank", "noopener,noreferrer");
        UI.showToast("تم إرسال الطلب #" + savedOrder.id + " للأدمن للموافقة، وفتح واتساب.", "success");
      } else {
        UI.showToast("تم إرسال الطلب #" + savedOrder.id + " إلى لوحة الأدمن وهو بانتظار الموافقة.", "success");
      }
    });

    if (sendWaBtn) {
      sendWaBtn.addEventListener("click", function () {
        if (!latestOrderMessage) return;

        if (!UI.isWhatsAppConfigured()) {
          if (waConfigWarning) waConfigWarning.hidden = false;
          UI.showToast("يرجى إضافة رقم الواتساب من لوحة الأدمن لتفعيل الإرسال المباشر.", "error");
          return;
        }

        window.open(UI.buildWhatsAppUrl(latestOrderMessage), "_blank", "noopener,noreferrer");
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!latestOrderMessage) return;
        UI.copyTextToClipboard(latestOrderMessage).then(function (ok) {
          if (ok) {
            UI.showToast("تم نسخ نص الطلب بنجاح.", "success");
          } else {
            UI.showToast("تعذر النسخ التلقائي، يرجى نسخ النص يدوياً.", "error");
          }
        });
      });
    }

    if (clearAfterBtn) {
      clearAfterBtn.addEventListener("click", function () {
        CART.clearCart();
        renderCheckoutItems();
        UI.showToast("تم تفريغ عربة التسوق بنجاح.", "info");
      });
    }

    renderCheckoutItems();
    updateAccountBannerAndPrefill();

    window.addEventListener("ayse:auth-changed", updateAccountBannerAndPrefill);
    window.addEventListener("ayse:data-synced", function () {
      renderCheckoutItems();
      paymentSelector = UI.initPaymentSelector("checkout-payment-options", "checkout-payment-info", "checkout-payment-method");
    });
  }

  document.addEventListener("DOMContentLoaded", initCheckoutPage);
})(window);
