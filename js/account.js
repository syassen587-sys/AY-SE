/**
 * ==========================================================================
 * AY SE — Separate Login, Registration & Account Dashboard Controller
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var DATA = global.AYSE_DATA;

  function initAuthAndAccountPages() {
    var UI = global.AYSE_UI;
    var AUTH = global.AYSE_AUTH;

    var loginRoot = document.getElementById("login-page-root");
    var registerRoot = document.getElementById("register-page-root");
    var accountRoot = document.getElementById("account-page-root");

    if (!loginRoot && !registerRoot && !accountRoot) return;

    var params = new URLSearchParams(window.location.search);
    var redirectTarget = params.get("redirect");

    document.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-toggle-pass]");
      if (!toggle) return;
      var targetId = toggle.getAttribute("data-toggle-pass");
      var inputEl = document.getElementById(targetId);
      if (!inputEl) return;
      var showing = inputEl.type === "text";
      inputEl.type = showing ? "password" : "text";
      toggle.textContent = showing ? "إظهار" : "إخفاء";
    });

    // Dedicated Login Page (login.html)
    var loginForm = document.getElementById("customer-login-form");
    if (loginForm && loginRoot) {
      if (AUTH.getCurrentUser()) {
        window.location.href = redirectTarget || "account.html";
        return;
      }
      var goRegLink = document.getElementById("go-register-link");
      if (goRegLink && redirectTarget) {
        goRegLink.href = "register.html?redirect=" + encodeURIComponent(redirectTarget);
      }

      loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var idVal = document.getElementById("login-identifier").value;
        var passVal = document.getElementById("login-password").value;
        var res = AUTH.login(idVal, passVal);
        if (!res.ok) {
          UI.showToast(res.error, "error");
          return;
        }
        loginForm.reset();
        UI.showToast("أهلاً بك يا " + res.user.name + "!", "success");
        window.location.href = redirectTarget || "account.html";
      });
    }

    // Dedicated Register Page (register.html)
    var registerForm = document.getElementById("customer-register-form");
    if (registerForm && registerRoot) {
      if (AUTH.getCurrentUser()) {
        window.location.href = redirectTarget || "account.html";
        return;
      }
      var goLoginLink = document.getElementById("go-login-link");
      if (goLoginLink && redirectTarget) {
        goLoginLink.href = "login.html?redirect=" + encodeURIComponent(redirectTarget);
      }

      registerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var res = AUTH.register({
          name: document.getElementById("reg-name").value,
          phone: document.getElementById("reg-phone").value,
          email: document.getElementById("reg-email").value,
          address: document.getElementById("reg-address").value,
          password: document.getElementById("reg-password").value
        });
        if (!res.ok) {
          UI.showToast(res.error, "error");
          return;
        }
        registerForm.reset();
        UI.showToast("تم إنشاء حسابك في AY SE بنجاح!", "success");
        window.location.href = redirectTarget || "account.html";
      });
    }

    // Account Dashboard Page (account.html)
    if (!accountRoot) return;

    var guestView = document.getElementById("account-guest-view");
    var userView = document.getElementById("account-user-view");
    var avatarEl = document.getElementById("acc-avatar");
    var nameTitleEl = document.getElementById("acc-user-name");
    var contactSubEl = document.getElementById("acc-user-contact");
    var logoutBtn = document.getElementById("acc-logout-btn");

    var profileForm = document.getElementById("acc-profile-form");
    var profName = document.getElementById("prof-name");
    var profPhone = document.getElementById("prof-phone");
    var profEmail = document.getElementById("prof-email");
    var profAddress = document.getElementById("prof-address");
    var profPass = document.getElementById("prof-new-pass");

    var ordersListEl = document.getElementById("acc-orders-list");
    var ordersEmptyEl = document.getElementById("acc-orders-empty");
    var favsGridEl = document.getElementById("acc-favorites-grid");
    var favsEmptyEl = document.getElementById("acc-favorites-empty");

    function renderAccountView() {
      var user = AUTH.getCurrentUser();
      if (!user) {
        guestView.hidden = false;
        userView.hidden = true;
        return;
      }

      guestView.hidden = true;
      userView.hidden = false;

      if (avatarEl) avatarEl.textContent = (user.name || "A").trim().charAt(0).toUpperCase();
      if (nameTitleEl) nameTitleEl.textContent = "أهلاً، " + user.name;
      if (contactSubEl) {
        contactSubEl.textContent = user.phone + (user.email ? " • " + user.email : "");
      }

      if (profName) profName.value = user.name || "";
      if (profPhone) profPhone.value = user.phone || "";
      if (profEmail) profEmail.value = user.email || "";
      if (profAddress) profAddress.value = user.address || "";

      renderOrders();
      renderFavorites(user);
    }

    function renderOrders() {
      if (!ordersListEl || !ordersEmptyEl) return;
      var orders = AUTH.getUserOrders();
      if (!orders.length) {
        ordersListEl.innerHTML = "";
        ordersEmptyEl.hidden = false;
        return;
      }

      ordersEmptyEl.hidden = true;
      ordersListEl.innerHTML = orders.map(function (order) {
        var meta = AUTH.getStatusMeta(order.status);
        var dateStr = order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" })
          : "";
        var itemsHtml = (order.items || []).map(function (it) {
          var colorTxt = it.color ? " (" + UI.escapeHtml(it.color) + ")" : "";
          return "<div>• " + UI.escapeHtml(it.name) + colorTxt + " × " + it.quantity + " — " + DATA.formatPrice(it.price * it.quantity) + "</div>";
        }).join("");

        var adminNoteHtml = order.adminNote
          ? '<div class="admin-note-box"><strong>رد الأدمن:</strong> ' + UI.escapeHtml(order.adminNote) + "</div>"
          : "";

        return (
          '<article class="order-card">' +
            '<div class="order-card-top">' +
              "<div>" +
                '<span class="order-id-badge">#' + UI.escapeHtml(order.id) + "</span>" +
                '<div style="font-size:0.82rem;color:var(--text-muted);">' + UI.escapeHtml(dateStr) + " • " + UI.escapeHtml(order.paymentLabel) + "</div>" +
              "</div>" +
              '<span class="order-status-pill ' + UI.escapeHtml(meta.badge) + '">' + UI.escapeHtml(meta.label) + "</span>" +
            "</div>" +
            '<div class="order-items-mini">' + itemsHtml + "</div>" +
            (order.transferRef
              ? '<div style="font-size:0.84rem;color:var(--text-secondary);">مرجع التحويل: <strong dir="ltr">' + UI.escapeHtml(order.transferRef) + "</strong></div>"
              : "") +
            adminNoteHtml +
            '<div class="order-card-footer">' +
              '<strong style="color:var(--accent);">الإجمالي: ' + DATA.formatPrice(order.total) + "</strong>" +
              '<button type="button" class="btn btn-outline btn-sm" data-wa-followup="' + UI.escapeHtml(order.id) + '">متابعة الطلب عبر واتساب</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    function renderFavorites(user) {
      if (!favsGridEl || !favsEmptyEl) return;
      var favProducts = (user.favorites || [])
        .map(function (id) { return DATA.getProductById(id); })
        .filter(Boolean);

      if (!favProducts.length) {
        favsGridEl.innerHTML = "";
        favsEmptyEl.hidden = false;
        return;
      }

      favsEmptyEl.hidden = true;
      favsGridEl.innerHTML = favProducts.map(UI.createProductCardHTML).join("");
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        AUTH.logout();
        renderAccountView();
        UI.showToast("تم تسجيل الخروج بنجاح.", "info");
      });
    }

    if (profileForm) {
      profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var res = AUTH.updateProfile({
          name: profName.value,
          phone: profPhone.value,
          email: profEmail.value,
          address: profAddress.value,
          newPassword: profPass.value
        });
        if (!res.ok) {
          UI.showToast(res.error, "error");
          return;
        }
        profPass.value = "";
        renderAccountView();
        UI.showToast("تم حفظ بيانات حسابك بنجاح.", "success");
      });
    }

    if (ordersListEl) {
      ordersListEl.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-wa-followup]");
        if (!btn) return;
        var oid = btn.getAttribute("data-wa-followup");
        if (!UI.isWhatsAppConfigured()) {
          UI.showToast("لم يتم إضافة رقم واتساب المتجر بعد في لوحة الأدمن.", "info");
          return;
        }
        var msg = "مرحباً متجر AY SE، أود متابعة طلبي رقم #" + oid;
        window.open(UI.buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
      });
    }

    renderAccountView();
    window.addEventListener("ayse:auth-changed", renderAccountView);
    window.addEventListener("ayse:favorites-changed", renderAccountView);
    window.addEventListener("ayse:orders-changed", renderAccountView);
    window.addEventListener("ayse:data-synced", renderAccountView);
  }

  document.addEventListener("DOMContentLoaded", initAuthAndAccountPages);
})(window);
