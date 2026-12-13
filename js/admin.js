/**
 * ==========================================================================
 * AY SE — No-Code Owner Admin Dashboard Controller (admin.html)
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var ADMIN_AUTH_STORAGE_KEY = "ayse_single_admin_v4";
  var ADMIN_SESSION_KEY = "ayse_admin_session_v3";
  var DATA = global.AYSE_DATA;

  var SINGLE_ADMIN_AUTH = {
    phone: "01102559236",
    passwordHash: "ayse_feacf64b"
  };

  function normalizePhone(raw) {
    var digits = String(raw || "").replace(/[^\d]/g, "");
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (/^201[0125]\d{8}$/.test(digits)) digits = digits.slice(1);
    return digits;
  }

  function hashSecret(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return "ayse_" + (h >>> 0).toString(16);
  }

  function getActiveAuth() {
    try {
      var raw = localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && normalizePhone(parsed.phone) && parsed.passwordHash) {
          return {
            phone: normalizePhone(parsed.phone),
            passwordHash: parsed.passwordHash
          };
        }
      }
    } catch (e) {
      // fallback to built-in owner credentials
    }
    if (normalizePhone(SINGLE_ADMIN_AUTH.phone) && SINGLE_ADMIN_AUTH.passwordHash) {
      return {
        phone: normalizePhone(SINGLE_ADMIN_AUTH.phone),
        passwordHash: SINGLE_ADMIN_AUTH.passwordHash
      };
    }
    return null;
  }

  function isAuthConfigured() {
    return Boolean(getActiveAuth());
  }

  function isAdminLoggedIn() {
    try {
      return isAuthConfigured() && sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function initAdminPage() {
    var root = document.getElementById("admin-page-root");
    if (!root) return;

    var UI = global.AYSE_UI;
    var AUTH = global.AYSE_AUTH;
    var loginGate = document.getElementById("admin-login-gate");
    var unconfiguredNotice = document.getElementById("admin-unconfigured-notice");
    var workspace = document.getElementById("admin-workspace");
    var loginForm = document.getElementById("admin-login-form");
    var logoutBtn = document.getElementById("admin-logout-btn");
    var statusEl = document.getElementById("admin-override-status");

    function updateStats() {
      var orders = AUTH ? AUTH.getAllOrders() : [];
      var users = AUTH ? AUTH.getAllUsers() : [];
      var pending = orders.filter(function (o) {
        return o.status === "pending_admin" || o.status === "new" || o.status === "pending_payment";
      }).length;

      var oc = document.getElementById("stat-orders-count");
      var pc = document.getElementById("stat-pending-count");
      var prc = document.getElementById("stat-products-count");
      var uc = document.getElementById("stat-users-count");

      if (oc) oc.textContent = String(orders.length);
      if (pc) pc.textContent = String(pending);
      if (prc) prc.textContent = String(DATA.PRODUCTS.length);
      if (uc) uc.textContent = String(users.length);
    }

    function updateGateVisibility() {
      if (isAdminLoggedIn()) {
        loginGate.hidden = true;
        workspace.hidden = false;
        updateStatusPill();
        updateStats();
        var active = getActiveAuth();
        var updPhoneEl = document.getElementById("admin-upd-phone");
        if (active && updPhoneEl) updPhoneEl.value = active.phone;
      } else {
        loginGate.hidden = false;
        workspace.hidden = true;
        if (unconfiguredNotice) {
          unconfiguredNotice.hidden = isAuthConfigured();
        }
      }
    }

    function updateStatusPill() {
      if (!statusEl) return;
      var hasCloud = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(DATA.SITE_CONFIG.cloudSyncUrl);
      if (hasCloud) {
        statusEl.textContent = "وضع الأدمن نشط — المزامنة لكل الأجهزة مفعلة";
      } else {
        statusEl.textContent = DATA.hasActiveOverrides()
          ? "وضع الأدمن نشط — التعديلات محفوظة ومطبقة"
          : "وضع الأدمن نشط";
      }
      var cloudBadge = document.getElementById("admin-cloud-badge");
      if (cloudBadge) {
        cloudBadge.textContent = hasCloud ? "متصل بجميع الأجهزة" : "غير مربوط بعد";
      }
    }

    function persistAndSync(nextConfig, nextCategories, nextProducts, localMessage) {
      DATA.saveOverrides(nextConfig, nextCategories, nextProducts);
      if (UI.applyDynamicBranding) UI.applyDynamicBranding();
      updateStatusPill();
      updateStats();

      var cloudReady = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(DATA.SITE_CONFIG.cloudSyncUrl);
      if (cloudReady) {
        DATA.pushToCloud()
          .then(function (res) {
            if (res && res.pushed) {
              UI.showToast(localMessage + " (تمت المزامنة لكل الأجهزة).", "success");
            } else {
              UI.showToast(localMessage, "success");
            }
          })
          .catch(function () {
            UI.showToast(localMessage + " (تعذرت المزامنة السحابية — تحقق من إعدادات Firebase).", "error");
          });
      } else {
        UI.showToast(localMessage, "success");
      }
    }

    function setFieldErr(input, msg) {
      var wrap = input.closest(".form-field");
      var err = wrap ? wrap.querySelector(".form-error") : null;
      if (wrap) wrap.classList.toggle("has-error", Boolean(msg));
      if (err) err.textContent = msg || "";
    }

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var phoneInput = document.getElementById("admin-login-phone");
      var passInput = document.getElementById("admin-login-pass");
      var phoneVal = normalizePhone(phoneInput.value);
      var passVal = passInput.value.trim();

      setFieldErr(phoneInput, "");
      setFieldErr(passInput, "");

      var activeAuth = getActiveAuth();

      if (!activeAuth) {
        if (!/^\d{10,15}$/.test(phoneVal)) {
          setFieldErr(phoneInput, "اكتب رقم موبايل صحيح من 10 إلى 15 رقماً.");
          return;
        }
        if (passVal.length < 4) {
          setFieldErr(passInput, "كلمة السر يجب أن تكون 4 أحرف أو أرقام على الأقل.");
          return;
        }

        var bound = { phone: phoneVal, passwordHash: hashSecret(passVal) };
        localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(bound));
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        loginForm.reset();
        updateGateVisibility();
        if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
        UI.showToast("تم حفظ حساب الأدمن والدخول بنجاح!", "success");
        return;
      }

      if (phoneVal === activeAuth.phone && hashSecret(passVal) === activeAuth.passwordHash) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        loginForm.reset();
        updateGateVisibility();
        if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
        UI.showToast("تم تسجيل دخول الأدمن بنجاح.", "success");
      } else {
        setFieldErr(phoneInput, "تأكد من رقم الأدمن الصحيح.");
        setFieldErr(passInput, "تأكد من كلمة السر الصحيحة.");
      }
    });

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

    logoutBtn.addEventListener("click", function () {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      updateGateVisibility();
      if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
      UI.showToast("تم تسجيل الخروج من وضع الأدمن.", "info");
    });

    function processImageFile(file, maxDimension) {
      return new Promise(function (resolve, reject) {
        if (!file || !file.type.startsWith("image/")) {
          reject(new Error("يرجى اختيار ملف صورة صالح."));
          return;
        }
        var reader = new FileReader();
        reader.onload = function (ev) {
          var img = new Image();
          img.onload = function () {
            var maxSide = Math.min(maxDimension || 540, 620);
            var w = img.width;
            var h = img.height;
            if (w > maxSide || h > maxSide) {
              if (w >= h) {
                h = Math.round((h * maxSide) / w);
                w = maxSide;
              } else {
                w = Math.round((w * maxSide) / h);
                h = maxSide;
              }
            }
            var canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d").drawImage(img, 0, 0, w, h);
            var outType = file.type === "image/png" ? "image/png" : "image/jpeg";
            var quality = outType === "image/jpeg" ? 0.72 : undefined;
            resolve(canvas.toDataURL(outType, quality));
          };
          img.onerror = function () { reject(new Error("تعذر قراءة الصورة.")); };
          img.src = ev.target.result;
        };
        reader.onerror = function () { reject(new Error("تعذر تحميل الملف.")); };
        reader.readAsDataURL(file);
      });
    }

    function bindImageUploader(fileInputId, pathInputId, previewImgId, maxDim) {
      var fileInput = document.getElementById(fileInputId);
      var pathInput = document.getElementById(pathInputId);
      var previewImg = document.getElementById(previewImgId);
      if (!fileInput || !pathInput || !previewImg) return;

      pathInput.addEventListener("input", function () {
        var val = pathInput.value.trim();
        if (val) previewImg.src = val;
      });

      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        processImageFile(file, maxDim).then(function (dataUrl) {
          pathInput.value = dataUrl;
          previewImg.src = dataUrl;
          UI.showToast("تم تجهيز الصورة — اضغط حفظ لتطبيقها.", "info");
        }).catch(function (err) {
          UI.showToast(err.message || "تعذر معالجة الصورة.", "error");
        });
      });
    }

    // Tabs switching
    var tabButtons = document.querySelectorAll("[data-admin-tab]");
    var tabPanels = document.querySelectorAll("[data-admin-panel]");
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-admin-tab");
        tabButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        tabPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-admin-panel") !== target;
        });
      });
    });

    // ----------------------------------------------------------------------
    // 1. Orders Management
    // ----------------------------------------------------------------------
    var ordersListEl = document.getElementById("admin-orders-list");
    var ordersEmptyEl = document.getElementById("admin-orders-empty");
    var ordersFilterEl = document.getElementById("admin-orders-filter");

    function renderAdminOrders() {
      if (!ordersListEl || !ordersEmptyEl || !AUTH) return;
      var filterVal = ordersFilterEl ? ordersFilterEl.value : "all";
      var orders = AUTH.getAllOrders();
      if (filterVal !== "all") {
        orders = orders.filter(function (o) { return o.status === filterVal; });
      }

      if (!orders.length) {
        ordersListEl.innerHTML = "";
        ordersEmptyEl.hidden = false;
        updateStats();
        return;
      }

      ordersEmptyEl.hidden = true;
      ordersListEl.innerHTML = orders.map(function (order) {
        var meta = AUTH.getStatusMeta(order.status);
        var dateStr = order.createdAt
          ? new Date(order.createdAt).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })
          : "";
        var itemsHtml = (order.items || []).map(function (it) {
          var colorTxt = it.color ? " • اللون: " + UI.escapeHtml(it.color) : "";
          return "<div>• " + UI.escapeHtml(it.name) + colorTxt + " × " + it.quantity + " (" + DATA.formatPrice(it.price * it.quantity) + ")</div>";
        }).join("");

        var statusOptions = AUTH.ORDER_STATUSES.map(function (s) {
          return '<option value="' + UI.escapeHtml(s.id) + '"' + (s.id === order.status ? " selected" : "") + ">" + UI.escapeHtml(s.label) + "</option>";
        }).join("");

        var custDigits = normalizePhone(order.customerPhone);
        var waCustHref = /^01[0125]\d{8}$/.test(custDigits)
          ? "https://wa.me/2" + custDigits + "?text=" + encodeURIComponent("أهلاً " + order.customerName + "، بخصوص طلبك رقم #" + order.id + " من متجر AY SE:")
          : "";

        var isPendingDecision = order.status === "pending_admin" || order.status === "new" || order.status === "pending_payment";
        var decisionBarHtml =
          '<div class="admin-decision-bar">' +
            '<input type="text" class="form-control admin-decision-note" data-decision-note="' + UI.escapeHtml(order.id) + '" value="' + UI.escapeHtml(order.adminNote || "") + '" placeholder="ملاحظة للعميل أو سبب الرفض (اختياري)...">' +
            '<button type="button" class="btn btn-approve btn-sm" data-approve-order="' + UI.escapeHtml(order.id) + '">' + (isPendingDecision ? "✓ موافقة على الطلب" : "✓ موافقة") + "</button>" +
            '<button type="button" class="btn btn-reject btn-sm" data-reject-order="' + UI.escapeHtml(order.id) + '">✕ رفض الطلب</button>' +
          "</div>";

        return (
          '<article class="order-card">' +
            '<div class="order-card-top">' +
              "<div>" +
                '<span class="order-id-badge">#' + UI.escapeHtml(order.id) + " — " + UI.escapeHtml(order.customerName) + "</span>" +
                '<div style="font-size:0.84rem;color:var(--text-muted);">' +
                  UI.escapeHtml(dateStr) + " • " +
                  '<span dir="ltr">' + UI.escapeHtml(order.customerPhone) + "</span> • " +
                  UI.escapeHtml(order.paymentLabel) +
                "</div>" +
              "</div>" +
              '<span class="order-status-pill ' + UI.escapeHtml(meta.badge) + '">' + UI.escapeHtml(meta.label) + "</span>" +
            "</div>" +
            '<div style="font-size:0.88rem;color:var(--text-secondary);"><strong>العنوان:</strong> ' + UI.escapeHtml(order.customerAddress) + "</div>" +
            (order.transferRef
              ? '<div style="font-size:0.86rem;color:var(--accent);"><strong>مرجع التحويل:</strong> <span dir="ltr">' + UI.escapeHtml(order.transferRef) + "</span></div>"
              : "") +
            (order.notes
              ? '<div style="font-size:0.86rem;color:var(--text-secondary);"><strong>ملاحظات العميل:</strong> ' + UI.escapeHtml(order.notes) + "</div>"
              : "") +
            '<div class="order-items-mini">' + itemsHtml + "</div>" +
            decisionBarHtml +
            '<div class="order-card-footer">' +
              '<strong style="color:var(--accent);font-size:1.05rem;">الإجمالي: ' + DATA.formatPrice(order.total) + "</strong>" +
              '<div class="admin-order-actions">' +
                '<select class="form-control admin-order-select" data-order-status="' + UI.escapeHtml(order.id) + '">' + statusOptions + "</select>" +
                (waCustHref ? '<a href="' + UI.escapeHtml(waCustHref) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">تواصل واتساب</a>' : "") +
                '<button type="button" class="btn btn-danger btn-sm" data-delete-order="' + UI.escapeHtml(order.id) + '">حذف</button>' +
              "</div>" +
            "</div>" +
          "</article>"
        );
      }).join("");

      updateStats();
    }

    if (ordersFilterEl) {
      ordersFilterEl.addEventListener("change", renderAdminOrders);
    }

    if (ordersListEl) {
      ordersListEl.addEventListener("change", function (event) {
        var sel = event.target.closest("[data-order-status]");
        if (!sel || !AUTH) return;
        var oid = sel.getAttribute("data-order-status");
        AUTH.updateOrderStatus(oid, sel.value);
        renderAdminOrders();
        UI.showToast("تم تحديث حالة الطلب #" + oid + ".", "success");
      });

      ordersListEl.addEventListener("click", function (event) {
        var approveBtn = event.target.closest("[data-approve-order]");
        if (approveBtn && AUTH) {
          var appId = approveBtn.getAttribute("data-approve-order");
          var noteInput = ordersListEl.querySelector('[data-decision-note="' + appId + '"]');
          var noteVal = noteInput ? noteInput.value.trim() : "";
          AUTH.approveOrder(appId, noteVal || "تمت الموافقة على طلبك وجاري المتابعة.");
          renderAdminOrders();
          UI.showToast("تمت الموافقة على الطلب #" + appId + ".", "success");
          return;
        }

        var rejectBtn = event.target.closest("[data-reject-order]");
        if (rejectBtn && AUTH) {
          var rejId = rejectBtn.getAttribute("data-reject-order");
          var rejInput = ordersListEl.querySelector('[data-decision-note="' + rejId + '"]');
          var rejReason = rejInput ? rejInput.value.trim() : "";
          AUTH.rejectOrder(rejId, rejReason || "نعتذر، لم يتم قبول الطلب حالياً.");
          renderAdminOrders();
          UI.showToast("تم رفض الطلب #" + rejId + ".", "info");
          return;
        }

        var delBtn = event.target.closest("[data-delete-order]");
        if (!delBtn || !AUTH) return;
        var oid = delBtn.getAttribute("data-delete-order");
        AUTH.deleteOrder(oid);
        renderAdminOrders();
        UI.showToast("تم حذف الطلب #" + oid + ".", "info");
      });
    }

    // ----------------------------------------------------------------------
    // 2. Contact, Payment Wallets & Links Form
    // ----------------------------------------------------------------------
    var contactForm = document.getElementById("admin-contact-form");
    var cfgWhatsappNum = document.getElementById("cfg-whatsapp-num");
    var cfgVodafoneCash = document.getElementById("cfg-vodafone-cash");
    var cfgEtisalatCash = document.getElementById("cfg-etisalat-cash");
    var cfgPaymentInstructions = document.getElementById("cfg-payment-instructions");
    var cfgWaDirectEnabled = document.getElementById("cfg-wa-direct-enabled");
    var cfgCodEnabled = document.getElementById("cfg-cod-enabled");
    var cfgWhatsappChannel = document.getElementById("cfg-whatsapp-channel");
    var cfgYoutubeUrl = document.getElementById("cfg-youtube-url");
    var cfgInstagramUrl = document.getElementById("cfg-instagram-url");
    var cfgFacebookUrl = document.getElementById("cfg-facebook-url");
    var cfgTiktokUrl = document.getElementById("cfg-tiktok-url");

    function populateContactForm() {
      var cfg = DATA.SITE_CONFIG;
      cfgWhatsappNum.value = cfg.whatsappNumber || "";
      if (cfgVodafoneCash) cfgVodafoneCash.value = cfg.vodafoneCashNumber || "";
      if (cfgEtisalatCash) cfgEtisalatCash.value = cfg.etisalatCashNumber || "";
      if (cfgPaymentInstructions) cfgPaymentInstructions.value = cfg.paymentInstructions || "";
      if (cfgWaDirectEnabled) cfgWaDirectEnabled.checked = cfg.whatsappDirectEnabled !== false;
      if (cfgCodEnabled) cfgCodEnabled.checked = cfg.codEnabled !== false;
      cfgWhatsappChannel.value = cfg.whatsappChannelUrl || "";
      cfgYoutubeUrl.value = cfg.youtubeUrl || "";
      cfgInstagramUrl.value = cfg.instagramUrl || "";
      cfgFacebookUrl.value = cfg.facebookUrl || "";
      cfgTiktokUrl.value = cfg.tiktokUrl || "";
    }

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
        whatsappNumber: cfgWhatsappNum.value.trim(),
        vodafoneCashNumber: cfgVodafoneCash ? cfgVodafoneCash.value.trim() : "",
        etisalatCashNumber: cfgEtisalatCash ? cfgEtisalatCash.value.trim() : "",
        paymentInstructions: cfgPaymentInstructions ? cfgPaymentInstructions.value.trim() : "",
        whatsappDirectEnabled: cfgWaDirectEnabled ? cfgWaDirectEnabled.checked : true,
        codEnabled: cfgCodEnabled ? cfgCodEnabled.checked : true,
        whatsappChannelUrl: cfgWhatsappChannel.value.trim(),
        youtubeUrl: cfgYoutubeUrl.value.trim(),
        instagramUrl: cfgInstagramUrl.value.trim(),
        facebookUrl: cfgFacebookUrl.value.trim(),
        tiktokUrl: cfgTiktokUrl.value.trim()
      });

      persistAndSync(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS, "تم حفظ أرقام الدفع والواتساب واللينكات بنجاح.");
    });

    // ----------------------------------------------------------------------
    // 3. Products Editor & CRUD
    // ----------------------------------------------------------------------
    var prodForm = document.getElementById("admin-product-form");
    var prodFormTitle = document.getElementById("admin-product-form-title");
    var prodEditId = document.getElementById("prod-edit-id");
    var prodName = document.getElementById("prod-name");
    var prodCategory = document.getElementById("prod-category");
    var prodPrice = document.getElementById("prod-price");
    var prodOldPrice = document.getElementById("prod-old-price");
    var prodPrepTime = document.getElementById("prod-prep-time");
    var prodColors = document.getElementById("prod-colors");
    var prodDesc = document.getElementById("prod-desc");
    var prodImgPath = document.getElementById("prod-image-path");
    var prodImgPreview = document.getElementById("prod-image-preview");
    var prodFeatured = document.getElementById("prod-featured");
    var prodInStock = document.getElementById("prod-instock");
    var prodSubmitBtn = document.getElementById("prod-submit-btn");
    var prodCancelBtn = document.getElementById("prod-cancel-edit-btn");
    var prodListEl = document.getElementById("admin-products-list");
    var prodCountEl = document.getElementById("admin-products-count");

    bindImageUploader("prod-image-file", "prod-image-path", "prod-image-preview", 680);

    function syncProductCategorySelect() {
      var prev = prodCategory.value;
      prodCategory.innerHTML = DATA.CATEGORIES.map(function (c) {
        return '<option value="' + UI.escapeHtml(c.id) + '">' + UI.escapeHtml(c.name) + "</option>";
      }).join("");
      if (prev && DATA.getCategoryById(prev)) {
        prodCategory.value = prev;
      }
    }

    function resetProductForm() {
      prodEditId.value = "";
      prodForm.reset();
      prodImgPath.value = "images/crochet/logo.svg";
      prodImgPreview.src = "images/crochet/logo.svg";
      prodInStock.checked = true;
      prodFeatured.checked = false;
      prodFormTitle.textContent = "إضافة منتج كروشيه جديد (أو تعديل كامل)";
      prodSubmitBtn.textContent = "إضافة المنتج";
      prodCancelBtn.hidden = true;
    }

    function renderAdminProductsList() {
      prodCountEl.textContent = DATA.PRODUCTS.length + " منتج";
      prodListEl.innerHTML = DATA.PRODUCTS.map(function (p) {
        var cat = DATA.getCategoryById(p.category);
        return (
          '<article class="admin-inline-row" data-inline-row="' + UI.escapeHtml(p.id) + '">' +
            '<div class="admin-inline-media">' +
              '<img src="' + UI.escapeHtml(p.image) + '" alt="' + UI.escapeHtml(p.name) + '" class="admin-list-thumb">' +
              '<label class="btn btn-outline btn-sm" style="cursor:pointer;">' +
                "تغيير الصورة" +
                '<input type="file" accept="image/*" data-inline-img="' + UI.escapeHtml(p.id) + '" hidden>' +
              "</label>" +
            "</div>" +
            '<div class="admin-inline-fields">' +
              '<div class="form-field">' +
                '<label class="control-label">اسم المنتج (' + UI.escapeHtml(cat ? cat.name : p.category) + ")</label>" +
                '<input type="text" class="form-control" data-inline-name="' + UI.escapeHtml(p.id) + '" value="' + UI.escapeHtml(p.name) + '">' +
              "</div>" +
              '<div class="form-field">' +
                '<label class="control-label">السعر (ج.م)</label>' +
                '<input type="number" min="1" step="1" class="form-control" data-inline-price="' + UI.escapeHtml(p.id) + '" value="' + Number(p.price) + '">' +
              "</div>" +
            "</div>" +
            '<div class="admin-inline-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-inline-save="' + UI.escapeHtml(p.id) + '">حفظ</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-product="' + UI.escapeHtml(p.id) + '">تعديل كامل</button>' +
              '<button type="button" class="btn btn-danger btn-sm" data-delete-product="' + UI.escapeHtml(p.id) + '">حذف</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    prodListEl.addEventListener("change", function (event) {
      var fileInput = event.target.closest("[data-inline-img]");
      if (!fileInput) return;
      var pid = fileInput.getAttribute("data-inline-img");
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;

      processImageFile(file, 680).then(function (dataUrl) {
        var nextProducts = DATA.PRODUCTS.map(function (item) {
          return item.id === pid ? Object.assign({}, item, { image: dataUrl }) : item;
        });
        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, nextProducts, "تم تغيير صورة المنتج وحفظها فوراً.");
        renderAdminProductsList();
      }).catch(function (err) {
        UI.showToast(err.message || "تعذر تغيير الصورة.", "error");
      });
    });

    prodListEl.addEventListener("click", function (event) {
      var saveBtn = event.target.closest("[data-inline-save]");
      if (saveBtn) {
        var id = saveBtn.getAttribute("data-inline-save");
        var row = saveBtn.closest("[data-inline-row]");
        var newName = row.querySelector('[data-inline-name="' + id + '"]').value.trim();
        var newPrice = Number(row.querySelector('[data-inline-price="' + id + '"]').value);

        if (!newName || !newPrice || newPrice <= 0) {
          UI.showToast("يرجى كتابة اسم وسعر صحيحين للمنتج.", "error");
          return;
        }

        var next = DATA.PRODUCTS.map(function (item) {
          return item.id === id ? Object.assign({}, item, { name: newName, price: newPrice }) : item;
        });

        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, next, "تم حفظ الاسم والسعر الجديدين.");
        renderAdminProductsList();
        return;
      }

      var editBtn = event.target.closest("[data-edit-product]");
      if (editBtn) {
        var editId = editBtn.getAttribute("data-edit-product");
        var p = DATA.getProductById(editId);
        if (!p) return;
        prodEditId.value = p.id;
        prodName.value = p.name;
        syncProductCategorySelect();
        prodCategory.value = p.category;
        prodPrice.value = String(p.price);
        if (prodOldPrice) prodOldPrice.value = p.oldPrice ? String(p.oldPrice) : "";
        if (prodPrepTime) prodPrepTime.value = p.prepTime || "";
        if (prodColors) prodColors.value = Array.isArray(p.colors) ? p.colors.join(", ") : "";
        prodDesc.value = p.description;
        prodImgPath.value = p.image;
        prodImgPreview.src = p.image;
        prodFeatured.checked = Boolean(p.featured);
        prodInStock.checked = p.inStock !== false;
        prodFormTitle.textContent = "تعديل كامل للمنتج: " + p.name;
        prodSubmitBtn.textContent = "حفظ التعديلات";
        prodCancelBtn.hidden = false;
        prodForm.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      var delBtn = event.target.closest("[data-delete-product]");
      if (delBtn) {
        var delId = delBtn.getAttribute("data-delete-product");
        var nextList = DATA.PRODUCTS.filter(function (i) { return i.id !== delId; });
        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, nextList, "تم حذف المنتج.");
        renderAdminProductsList();
        if (prodEditId.value === delId) resetProductForm();
      }
    });

    prodForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameVal = prodName.value.trim();
      var priceVal = Number(prodPrice.value);
      var oldPriceVal = prodOldPrice ? Number(prodOldPrice.value) || 0 : 0;
      var prepVal = prodPrepTime ? prodPrepTime.value.trim() : "";
      var colorsArr = prodColors && prodColors.value.trim()
        ? prodColors.value.split(/[،,]/).map(function (c) { return c.trim(); }).filter(Boolean)
        : [];
      var descVal = prodDesc.value.trim();

      if (!nameVal || !priceVal || priceVal <= 0 || !descVal) {
        UI.showToast("يرجى إدخال اسم المنتج والسعر والوصف بشكل صحيح.", "error");
        return;
      }

      var nextProducts = DATA.PRODUCTS.slice();
      var editingId = prodEditId.value.trim();
      var payload = {
        id: editingId || ("ayse-prod-" + Date.now()),
        name: nameVal,
        category: prodCategory.value || (DATA.CATEGORIES[0] && DATA.CATEGORIES[0].id) || "bags",
        price: priceVal,
        oldPrice: oldPriceVal,
        colors: colorsArr,
        prepTime: prepVal,
        description: descVal,
        image: prodImgPath.value.trim() || "images/crochet/logo.svg",
        featured: prodFeatured.checked,
        inStock: prodInStock.checked
      };

      if (editingId) {
        nextProducts = nextProducts.map(function (item) {
          return item.id === editingId ? payload : item;
        });
      } else {
        nextProducts.unshift(payload);
      }

      try {
        persistAndSync(
          DATA.SITE_CONFIG,
          DATA.CATEGORIES,
          nextProducts,
          editingId ? "تم تحديث المنتج بنجاح." : "تمت إضافة المنتج الجديد للمتجر."
        );
        renderAdminProductsList();
        resetProductForm();
      } catch (e) {
        UI.showToast("تعذر حفظ المنتج (جرب صورة أصغر حجماً).", "error");
      }
    });

    prodCancelBtn.addEventListener("click", resetProductForm);

    // ----------------------------------------------------------------------
    // 4. Categories CRUD
    // ----------------------------------------------------------------------
    var catForm = document.getElementById("admin-category-form");
    var catFormTitle = document.getElementById("admin-cat-form-title");
    var catEditId = document.getElementById("cat-edit-id");
    var catName = document.getElementById("cat-name");
    var catDesc = document.getElementById("cat-desc");
    var catImgPath = document.getElementById("cat-image-path");
    var catImgPreview = document.getElementById("cat-image-preview");
    var catSubmitBtn = document.getElementById("cat-submit-btn");
    var catCancelBtn = document.getElementById("cat-cancel-edit-btn");
    var catListEl = document.getElementById("admin-categories-list");
    var catCountEl = document.getElementById("admin-categories-count");

    bindImageUploader("cat-image-file", "cat-image-path", "cat-image-preview", 680);

    function resetCategoryForm() {
      catEditId.value = "";
      catForm.reset();
      catImgPath.value = "images/crochet/logo.svg";
      catImgPreview.src = "images/crochet/logo.svg";
      catFormTitle.textContent = "إضافة قسم جديد";
      catSubmitBtn.textContent = "إضافة القسم";
      catCancelBtn.hidden = true;
    }

    function renderAdminCategoriesList() {
      catCountEl.textContent = String(DATA.CATEGORIES.length);
      catListEl.innerHTML = DATA.CATEGORIES.map(function (c) {
        var count = DATA.getProductsByCategory(c.id).length;
        return (
          '<article class="admin-list-item">' +
            '<img src="' + UI.escapeHtml(c.image) + '" alt="' + UI.escapeHtml(c.name) + '" class="admin-list-thumb">' +
            '<div class="admin-list-meta">' +
              "<h3>" + UI.escapeHtml(c.name) + "</h3>" +
              "<p>" + count + " منتجات</p>" +
            "</div>" +
            '<div class="admin-list-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-cat="' + UI.escapeHtml(c.id) + '">تعديل</button>' +
              '<button type="button" class="btn btn-danger btn-sm" data-delete-cat="' + UI.escapeHtml(c.id) + '">حذف</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    catForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameVal = catName.value.trim();
      var descVal = catDesc.value.trim();
      if (!nameVal || !descVal) {
        UI.showToast("يرجى إدخال اسم القسم والوصف.", "error");
        return;
      }

      var nextCats = DATA.CATEGORIES.slice();
      var editingId = catEditId.value.trim();
      var payload = {
        id: editingId || ("cat-" + Date.now()),
        name: nameVal,
        description: descVal,
        image: catImgPath.value.trim() || "images/crochet/logo.svg"
      };

      if (editingId) {
        nextCats = nextCats.map(function (c) { return c.id === editingId ? payload : c; });
      } else {
        nextCats.push(payload);
      }

      persistAndSync(DATA.SITE_CONFIG, nextCats, DATA.PRODUCTS, editingId ? "تم تحديث القسم بنجاح." : "تمت إضافة القسم الجديد.");
      renderAdminCategoriesList();
      syncProductCategorySelect();
      resetCategoryForm();
    });

    catCancelBtn.addEventListener("click", resetCategoryForm);

    catListEl.addEventListener("click", function (event) {
      var editBtn = event.target.closest("[data-edit-cat]");
      if (editBtn) {
        var id = editBtn.getAttribute("data-edit-cat");
        var c = DATA.getCategoryById(id);
        if (!c) return;
        catEditId.value = c.id;
        catName.value = c.name;
        catDesc.value = c.description;
        catImgPath.value = c.image;
        catImgPreview.src = c.image;
        catFormTitle.textContent = "تعديل قسم: " + c.name;
        catSubmitBtn.textContent = "حفظ التعديل";
        catCancelBtn.hidden = false;
        catForm.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      var delBtn = event.target.closest("[data-delete-cat]");
      if (delBtn) {
        var delId = delBtn.getAttribute("data-delete-cat");
        if (DATA.CATEGORIES.length <= 1) {
          UI.showToast("يجب أن يحتوي المتجر على قسم واحد على الأقل.", "error");
          return;
        }
        if (DATA.getProductsByCategory(delId).length > 0) {
          UI.showToast("لا يمكن حذف قسم يحتوي على منتجات حالياً.", "error");
          return;
        }
        var nextCats = DATA.CATEGORIES.filter(function (c) { return c.id !== delId; });
        persistAndSync(DATA.SITE_CONFIG, nextCats, DATA.PRODUCTS, "تم حذف القسم.");
        renderAdminCategoriesList();
        syncProductCategorySelect();
      }
    });

    // ----------------------------------------------------------------------
    // 5. Visual Theme Customizer & Brand/Homepage Texts
    // ----------------------------------------------------------------------
    var themeForm = document.getElementById("admin-theme-form");
    var themePresetsEl = document.getElementById("admin-theme-presets");
    var customAccentPicker = document.getElementById("cfg-custom-accent-picker");
    var customAccentInput = document.getElementById("cfg-custom-accent");
    var customBgPicker = document.getElementById("cfg-custom-bg-picker");
    var customBgInput = document.getElementById("cfg-custom-bg");
    var clearAccentBtn = document.getElementById("clear-accent-btn");
    var clearBgBtn = document.getElementById("clear-bg-btn");
    var annEnabled = document.getElementById("cfg-ann-enabled");
    var annText = document.getElementById("cfg-ann-text");

    var selectedPreset = DATA.SITE_CONFIG.themePreset || "warm-crochet";

    function renderThemePresets() {
      if (!themePresetsEl || !DATA.THEME_PRESETS) return;
      themePresetsEl.innerHTML = Object.keys(DATA.THEME_PRESETS).map(function (key) {
        var p = DATA.THEME_PRESETS[key];
        var isSel = selectedPreset === p.id;
        return (
          '<button type="button" class="theme-preset-card' + (isSel ? " is-selected" : "") + '" data-theme-pick="' + UI.escapeHtml(p.id) + '">' +
            '<div class="theme-swatch-pair">' +
              '<span class="theme-swatch-circle" style="background:' + UI.escapeHtml(p.bgPrimary) + ';"></span>' +
              '<span class="theme-swatch-circle" style="background:' + UI.escapeHtml(p.accent) + ';"></span>' +
            "</div>" +
            '<span style="font-weight:700;font-size:0.9rem;">' + UI.escapeHtml(p.name) + "</span>" +
          "</button>"
        );
      }).join("");
    }

    function populateThemeForm() {
      var cfg = DATA.SITE_CONFIG;
      selectedPreset = cfg.themePreset || "warm-crochet";
      var preset = (DATA.THEME_PRESETS && DATA.THEME_PRESETS[selectedPreset]) || { accent: "#c06c47", bgPrimary: "#fdf8f3" };
      if (customAccentInput) customAccentInput.value = cfg.customAccent || "";
      if (customAccentPicker) customAccentPicker.value = cfg.customAccent || preset.accent;
      if (customBgInput) customBgInput.value = cfg.customBg || "";
      if (customBgPicker) customBgPicker.value = cfg.customBg || preset.bgPrimary;
      if (annEnabled) annEnabled.checked = cfg.announcementEnabled !== false;
      if (annText) annText.value = cfg.announcementText || "";
      renderThemePresets();
    }

    if (themePresetsEl) {
      themePresetsEl.addEventListener("click", function (event) {
        var card = event.target.closest("[data-theme-pick]");
        if (!card) return;
        selectedPreset = card.getAttribute("data-theme-pick");
        var preset = DATA.THEME_PRESETS[selectedPreset];
        if (preset) {
          if (customAccentPicker && !customAccentInput.value) customAccentPicker.value = preset.accent;
          if (customBgPicker && !customBgInput.value) customBgPicker.value = preset.bgPrimary;
        }
        renderThemePresets();
        if (DATA.applyThemeVariables) {
          DATA.applyThemeVariables(Object.assign({}, DATA.SITE_CONFIG, {
            themePreset: selectedPreset,
            customAccent: customAccentInput.value.trim(),
            customBg: customBgInput.value.trim()
          }));
        }
      });
    }

    if (customAccentPicker && customAccentInput) {
      customAccentPicker.addEventListener("input", function () { customAccentInput.value = customAccentPicker.value; });
      customAccentInput.addEventListener("input", function () {
        if (/^#[0-9a-fA-F]{6}$/.test(customAccentInput.value.trim())) {
          customAccentPicker.value = customAccentInput.value.trim();
        }
      });
    }
    if (customBgPicker && customBgInput) {
      customBgPicker.addEventListener("input", function () { customBgInput.value = customBgPicker.value; });
      customBgInput.addEventListener("input", function () {
        if (/^#[0-9a-fA-F]{6}$/.test(customBgInput.value.trim())) {
          customBgPicker.value = customBgInput.value.trim();
        }
      });
    }
    if (clearAccentBtn) clearAccentBtn.addEventListener("click", function () { customAccentInput.value = ""; });
    if (clearBgBtn) clearBgBtn.addEventListener("click", function () { customBgInput.value = ""; });

    if (themeForm) {
      themeForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
          themePreset: selectedPreset,
          customAccent: customAccentInput.value.trim(),
          customBg: customBgInput.value.trim(),
          announcementEnabled: annEnabled.checked,
          announcementText: annText.value.trim()
        });
        persistAndSync(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS, "تم تطبيق مظهر التطبيق وإعدادات الإعلان بنجاح.");
      });
    }

    var settingsForm = document.getElementById("admin-settings-form");
    var cfgBrandName = document.getElementById("cfg-brand-name");
    var cfgOwnerName = document.getElementById("cfg-owner-name");
    var cfgOwnerEn = document.getElementById("cfg-owner-en");
    var cfgHeroBadge = document.getElementById("cfg-hero-badge");
    var cfgHeroTitle = document.getElementById("cfg-hero-title");
    var cfgHeroBrandLine = document.getElementById("cfg-hero-brand-line");
    var cfgHeroCta = document.getElementById("cfg-hero-cta");
    var cfgHeroDesc = document.getElementById("cfg-hero-desc");
    var cfgP1Title = document.getElementById("cfg-p1-title");
    var cfgP1Desc = document.getElementById("cfg-p1-desc");
    var cfgP2Title = document.getElementById("cfg-p2-title");
    var cfgP2Desc = document.getElementById("cfg-p2-desc");
    var cfgP3Title = document.getElementById("cfg-p3-title");
    var cfgP3Desc = document.getElementById("cfg-p3-desc");
    var cfgLogoPath = document.getElementById("cfg-logo-path");
    var cfgLogoPreview = document.getElementById("cfg-logo-preview");
    var cfgProfilePath = document.getElementById("cfg-profile-path");
    var cfgProfilePreview = document.getElementById("cfg-profile-preview");

    function populateBrandForm() {
      var cfg = DATA.SITE_CONFIG;
      cfgBrandName.value = cfg.brandName || "";
      cfgOwnerName.value = cfg.ownerName || "";
      cfgOwnerEn.value = cfg.ownerNameEn || "";
      cfgHeroBadge.value = cfg.heroBadge || "";
      cfgHeroTitle.value = cfg.heroTitle || "";
      cfgHeroBrandLine.value = cfg.heroBrandLine || "";
      if (cfgHeroCta) cfgHeroCta.value = cfg.heroCtaText || "";
      cfgHeroDesc.value = cfg.heroDescription || "";
      if (cfgP1Title) cfgP1Title.value = cfg.pillar1Title || "";
      if (cfgP1Desc) cfgP1Desc.value = cfg.pillar1Desc || "";
      if (cfgP2Title) cfgP2Title.value = cfg.pillar2Title || "";
      if (cfgP2Desc) cfgP2Desc.value = cfg.pillar2Desc || "";
      if (cfgP3Title) cfgP3Title.value = cfg.pillar3Title || "";
      if (cfgP3Desc) cfgP3Desc.value = cfg.pillar3Desc || "";
      cfgLogoPath.value = cfg.logoPath || "images/crochet/logo.svg";
      cfgLogoPreview.src = cfg.logoPath || "images/crochet/logo.svg";
      cfgProfilePath.value = cfg.profileImagePath || "images/crochet/hero-crochet.svg";
      cfgProfilePreview.src = cfg.profileImagePath || "images/crochet/hero-crochet.svg";
    }

    bindImageUploader("cfg-logo-file", "cfg-logo-path", "cfg-logo-preview", 420);
    bindImageUploader("cfg-profile-file", "cfg-profile-path", "cfg-profile-preview", 820);

    settingsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
        brandName: cfgBrandName.value.trim() || "AY SE",
        ownerName: cfgOwnerName.value.trim() || "كروشيه هاند ميد",
        ownerNameEn: cfgOwnerEn.value.trim(),
        heroBadge: cfgHeroBadge.value.trim(),
        heroTitle: cfgHeroTitle.value.trim() || "AY SE كروشيه",
        heroBrandLine: cfgHeroBrandLine.value.trim(),
        heroCtaText: cfgHeroCta ? cfgHeroCta.value.trim() : "",
        heroDescription: cfgHeroDesc.value.trim(),
        pillar1Title: cfgP1Title ? cfgP1Title.value.trim() : "",
        pillar1Desc: cfgP1Desc ? cfgP1Desc.value.trim() : "",
        pillar2Title: cfgP2Title ? cfgP2Title.value.trim() : "",
        pillar2Desc: cfgP2Desc ? cfgP2Desc.value.trim() : "",
        pillar3Title: cfgP3Title ? cfgP3Title.value.trim() : "",
        pillar3Desc: cfgP3Desc ? cfgP3Desc.value.trim() : "",
        logoPath: cfgLogoPath.value.trim() || "images/crochet/logo.svg",
        profileImagePath: cfgProfilePath.value.trim() || "images/crochet/hero-crochet.svg"
      });

      try {
        persistAndSync(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS, "تم حفظ الهوية والنصوص والصور بنجاح.");
      } catch (e) {
        UI.showToast("تعذر الحفظ (جرب صورة أصغر حجماً).", "error");
      }
    });

    // ----------------------------------------------------------------------
    // 6. Customers List, Cloud Sync & Backup
    // ----------------------------------------------------------------------
    var usersListEl = document.getElementById("admin-users-list");
    var usersEmptyEl = document.getElementById("admin-users-empty");
    var usersCountEl = document.getElementById("admin-users-count");

    function renderAdminUsers() {
      if (!usersListEl || !usersEmptyEl || !AUTH) return;
      var users = AUTH.getAllUsers();
      var allOrders = AUTH.getAllOrders();
      if (usersCountEl) usersCountEl.textContent = users.length + " عميل";

      if (!users.length) {
        usersListEl.innerHTML = "";
        usersEmptyEl.hidden = false;
        return;
      }

      usersEmptyEl.hidden = true;
      usersListEl.innerHTML = users.map(function (u) {
        var orderCount = allOrders.filter(function (o) {
          return o.userId === u.id || normalizePhone(o.customerPhone) === normalizePhone(u.phone);
        }).length;
        return (
          '<article class="admin-list-item">' +
            '<div class="account-big-avatar" style="width:48px;height:48px;font-size:1.15rem;border-radius:12px;">' + UI.escapeHtml((u.name || "A").charAt(0).toUpperCase()) + "</div>" +
            '<div class="admin-list-meta">' +
              "<h3>" + UI.escapeHtml(u.name) + "</h3>" +
              '<p><span dir="ltr">' + UI.escapeHtml(u.phone) + "</span>" + (u.email ? " • " + UI.escapeHtml(u.email) : "") + " • " + orderCount + " طلبات</p>" +
              (u.address ? "<p>" + UI.escapeHtml(u.address) + "</p>" : "") +
            "</div>" +
            '<span class="meta-chip">' + (u.favorites ? u.favorites.length : 0) + " مفضلة</span>" +
          "</article>"
        );
      }).join("");
    }

    var cloudForm = document.getElementById("admin-cloud-form");
    var cfgCloudUrl = document.getElementById("cfg-cloud-url");
    var cfgWsUrl = document.getElementById("cfg-ws-url");
    var cfgFbPaste = document.getElementById("cfg-fb-paste");
    var cfgFbApiKey = document.getElementById("cfg-fb-apikey");
    var cfgFbAppId = document.getElementById("cfg-fb-appid");
    var cloudPullBtn = document.getElementById("admin-cloud-pull-btn");
    var cloudDiagBox = document.getElementById("admin-cloud-diag");
    var cloudDiagText = document.getElementById("admin-cloud-diag-text");

    function updateCloudDiagnostics(overrideMsg) {
      if (!cloudDiagBox || !cloudDiagText) return;
      var msg = overrideMsg || "";
      if (!msg && global.AYSE_FIREBASE_SYNC) {
        if (global.location && global.location.protocol === "file:") {
          msg = "تنبيه: أنت فاتح الصفحة كملف (file://). المزامنة عبر المتصفح تعمل على الجهاز الحالي، وللمزامنة بين عدة أجهزة ارفع الموقع على استضافة مجانية مثل Firebase Hosting أو Netlify.";
        } else if (!global.AYSE_FIREBASE_SYNC.isFirestoreConfigured() && !DATA.SITE_CONFIG.cloudSyncUrl) {
          msg = "المزامنة السحابية اختيارية: لو تريد تحديث الموبايلات الأخرى تلقائياً الصق كود firebaseConfig أو رابط Realtime Database.";
        } else if (global.AYSE_FIREBASE_SYNC.getLastError()) {
          msg = "سبب توقف المزامنة: " + global.AYSE_FIREBASE_SYNC.getLastError();
        }
      }
      cloudDiagBox.hidden = !msg;
      cloudDiagText.textContent = msg;
    }

    if (cfgFbPaste && cfgFbApiKey && cfgFbAppId) {
      cfgFbPaste.addEventListener("input", function () {
        var raw = cfgFbPaste.value;
        var apiMatch = raw.match(/apiKey\s*:\s*["']([^"']+)["']/);
        var appMatch = raw.match(/appId\s*:\s*["']([^"']+)["']/);
        var dbMatch = raw.match(/databaseURL\s*:\s*["']([^"']+)["']/);
        if (apiMatch && apiMatch[1] !== "YOUR_API_KEY") cfgFbApiKey.value = apiMatch[1].trim();
        if (appMatch && appMatch[1] !== "YOUR_APP_ID") cfgFbAppId.value = appMatch[1].trim();
        if (dbMatch && dbMatch[1] !== "رابط_قاعدة_البيانات_الذي_نسخته" && cfgCloudUrl) {
          cfgCloudUrl.value = dbMatch[1].trim();
        }
      });
    }

    if (cfgCloudUrl) cfgCloudUrl.value = DATA.SITE_CONFIG.cloudSyncUrl || "";
    if (cfgWsUrl) cfgWsUrl.value = DATA.SITE_CONFIG.wsSyncUrl || "";
    if (global.AYSE_FIREBASE_SYNC && cfgFbApiKey && cfgFbAppId) {
      var activeFb = global.AYSE_FIREBASE_SYNC.getActiveFirebaseConfig();
      if (activeFb.apiKey && activeFb.apiKey !== "YOUR_API_KEY") cfgFbApiKey.value = activeFb.apiKey;
      if (activeFb.appId && activeFb.appId !== "YOUR_APP_ID") cfgFbAppId.value = activeFb.appId;
    }
    updateCloudDiagnostics();
    window.addEventListener("ayse:sync-error", function (ev) {
      updateCloudDiagnostics("خطأ من Firestore: " + (ev.detail || ""));
    });

    if (cloudForm && cfgCloudUrl) {
      cloudForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var urlVal = cfgCloudUrl.value.trim();
        var wsVal = cfgWsUrl ? cfgWsUrl.value.trim() : "";
        var apiKeyVal = cfgFbApiKey ? cfgFbApiKey.value.trim() : "";
        var appIdVal = cfgFbAppId ? cfgFbAppId.value.trim() : "";

        var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
          cloudSyncUrl: urlVal,
          wsSyncUrl: wsVal
        });
        DATA.saveOverrides(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS);
        if (DATA.connectWebSocketSync) DATA.connectWebSocketSync();

        var fsPromise = (global.AYSE_FIREBASE_SYNC && apiKeyVal && appIdVal)
          ? global.AYSE_FIREBASE_SYNC.saveFirebaseKeys(apiKeyVal, appIdVal, { databaseURL: urlVal })
          : Promise.resolve({ started: false, reason: "" });

        fsPromise.then(function (fsRes) {
          updateStatusPill();
          updateCloudDiagnostics(fsRes && fsRes.reason && !urlVal ? fsRes.reason : "");

          var cloudReady = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(urlVal);
          if (!cloudReady) {
            UI.showToast("أدخل apiKey و appId الحقيقيين أو رابط Realtime Database.", "info");
            return;
          }
          DATA.pushToCloud()
            .then(function (res) {
              if (res && res.pushed) {
                updateCloudDiagnostics("");
                UI.showToast("تم ربط Firebase ومزامنة جميع البيانات لكل الأجهزة بنجاح!", "success");
              } else {
                UI.showToast(fsRes && fsRes.reason ? fsRes.reason : "تعذر بدء المزامنة.", "error");
              }
            })
            .catch(function (err) {
              var errMsg = err && err.message ? err.message : "خطأ غير معروف";
              updateCloudDiagnostics("فشل الإرسال إلى Firebase: " + errMsg);
              UI.showToast("تعذر الاتصال بـ Firebase: " + errMsg, "error");
            });
        });
      });
    }

    if (cloudPullBtn) {
      cloudPullBtn.addEventListener("click", function () {
        var pullPromise = null;
        if (global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.isReady()) {
          pullPromise = global.AYSE_FIREBASE_SYNC.pullDocOnce();
        } else if (DATA.SITE_CONFIG.cloudSyncUrl) {
          pullPromise = DATA.syncFromCloud();
        } else {
          UI.showToast("أدخل مفاتيح Firebase أو رابط Realtime Database واحفظه أولاً.", "error");
          return;
        }

        pullPromise.then(function (res) {
          if (res && res.synced) {
            refreshAllAdminPanels();
            updateCloudDiagnostics("");
            UI.showToast("تم جلب أحدث البيانات من السحابة بنجاح.", "success");
          } else {
            UI.showToast("لا توجد بيانات محفوظة في السحابة بعد.", "info");
          }
        }).catch(function (err) {
          updateCloudDiagnostics("فشل الجلب: " + err.message);
          UI.showToast("تعذر الجلب: " + err.message, "error");
        });
      });
    }

    var updateAuthForm = document.getElementById("admin-update-auth-form");
    var updPhoneInput = document.getElementById("admin-upd-phone");
    var updPassInput = document.getElementById("admin-upd-pass");

    if (updateAuthForm && updPhoneInput && updPassInput) {
      var curAuth = getActiveAuth();
      if (curAuth) updPhoneInput.value = curAuth.phone;

      updateAuthForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var nextPhone = normalizePhone(updPhoneInput.value);
        var nextPass = updPassInput.value.trim();
        if (!/^\d{10,15}$/.test(nextPhone)) {
          UI.showToast("يرجى إدخال رقم موبايل صحيح.", "error");
          return;
        }
        if (nextPass.length < 4) {
          UI.showToast("كلمة السر يجب أن تكون 4 أحرف أو أرقام على الأقل.", "error");
          return;
        }
        localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify({
          phone: nextPhone,
          passwordHash: hashSecret(nextPass)
        }));
        updPassInput.value = "";
        if (DATA.isAnyCloudConfigured && DATA.isAnyCloudConfigured() && DATA.pushToCloud) {
          DATA.pushToCloud()
            .then(function () { UI.showToast("تم تحديث بيانات الأدمن ومزامنتها لجميع الأجهزة.", "success"); })
            .catch(function () { UI.showToast("تم تحديث بيانات الأدمن محلياً.", "success"); });
        } else {
          UI.showToast("تم تحديث رقم الأدمن وكلمة السر بنجاح.", "success");
        }
      });
    }

    function downloadTextFile(filename, content, mimeType) {
      var blob = new Blob([content], { type: mimeType });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    document.getElementById("admin-download-js-btn").addEventListener("click", function () {
      downloadTextFile("products.js", DATA.generateProductsJsSource(), "application/javascript;charset=utf-8");
      UI.showToast("تم تنزيل ملف products.js المحدث.", "success");
    });

    var dlFbBtn = document.getElementById("admin-download-fb-btn");
    if (dlFbBtn && global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.generateFirebaseSyncJsSource) {
      dlFbBtn.addEventListener("click", function () {
        downloadTextFile("firebase-sync.js", global.AYSE_FIREBASE_SYNC.generateFirebaseSyncJsSource(), "application/javascript;charset=utf-8");
        UI.showToast("تم تنزيل ملف firebase-sync.js الجاهز.", "success");
      });
    }

    document.getElementById("admin-export-json-btn").addEventListener("click", function () {
      var authExport = AUTH && AUTH.getCloudExport ? AUTH.getCloudExport() : { users: [], orders: [] };
      var backup = JSON.stringify({
        siteConfig: DATA.SITE_CONFIG,
        categories: DATA.CATEGORIES,
        products: DATA.PRODUCTS,
        users: authExport.users,
        orders: authExport.orders
      }, null, 2);
      downloadTextFile("ayse-crochet-backup.json", backup, "application/json;charset=utf-8");
      UI.showToast("تم حفظ النسخة الاحتياطية.", "success");
    });

    document.getElementById("admin-import-json-input").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          if (!parsed.siteConfig || !Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
            throw new Error("invalid");
          }
          if (AUTH && AUTH.mergeCloudData) {
            AUTH.mergeCloudData(parsed.users, parsed.orders);
          }
          persistAndSync(parsed.siteConfig, parsed.categories, parsed.products, "تم استرجاع النسخة الاحتياطية بنجاح.");
          refreshAllAdminPanels();
        } catch (e) {
          UI.showToast("ملف النسخة الاحتياطية غير صالح.", "error");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("admin-reset-all-btn").addEventListener("click", function () {
      DATA.resetOverrides();
      if (UI.applyDynamicBranding) UI.applyDynamicBranding();
      refreshAllAdminPanels();
      UI.showToast("تمت استعادة الإعدادات الافتراضية لمتجر الكروشيه.", "info");
    });

    function refreshAllAdminPanels() {
      updateGateVisibility();
      populateContactForm();
      populateThemeForm();
      populateBrandForm();
      syncProductCategorySelect();
      renderAdminProductsList();
      renderAdminCategoriesList();
      renderAdminOrders();
      renderAdminUsers();
      updateStats();
    }

    refreshAllAdminPanels();

    window.addEventListener("ayse:data-synced", function () {
      if (cfgCloudUrl) cfgCloudUrl.value = DATA.SITE_CONFIG.cloudSyncUrl || "";
      if (cfgWsUrl) cfgWsUrl.value = DATA.SITE_CONFIG.wsSyncUrl || "";
      refreshAllAdminPanels();
    });
    window.addEventListener("ayse:ws-status", function () {
      updateStatusPill();
    });
    window.addEventListener("ayse:orders-changed", function () {
      renderAdminOrders();
      renderAdminUsers();
    });
    window.addEventListener("ayse:auth-changed", function () {
      renderAdminUsers();
      updateStats();
    });
  }

  document.addEventListener("DOMContentLoaded", initAdminPage);
})(window);
