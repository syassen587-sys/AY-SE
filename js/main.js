/**
 * ==========================================================================
 * AY SE — Main Shared UI, Crochet Catalog, Account Nav & Payment Selector
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var DATA = global.AYSE_DATA;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initPageLoader() {
    var loader = document.getElementById("page-loader");
    if (!loader) return;

    function hideLoader() {
      loader.classList.add("is-hidden");
    }

    if (document.readyState === "complete") {
      setTimeout(hideLoader, 160);
    } else {
      window.addEventListener("load", function () {
        setTimeout(hideLoader, 160);
      });
      setTimeout(hideLoader, 1200);
    }
  }

  function initNavigation() {
    var header = document.getElementById("site-header");
    var toggleBtn = document.getElementById("menu-toggle");
    var navMenu = document.getElementById("nav-links");

    if (header) {
      window.addEventListener("scroll", function () {
        if (window.scrollY > 12) {
          header.classList.add("is-scrolled");
        } else {
          header.classList.remove("is-scrolled");
        }
      }, { passive: true });
    }

    if (toggleBtn && navMenu) {
      function closeMenu() {
        toggleBtn.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      }

      toggleBtn.addEventListener("click", function () {
        var isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
        toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
        navMenu.classList.toggle("is-open", !isExpanded);
      });

      navMenu.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          closeMenu();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeMenu();
        }
      });

      document.addEventListener("click", function (event) {
        if (!navMenu.contains(event.target) && !toggleBtn.contains(event.target)) {
          closeMenu();
        }
      });
    }
  }

  function showToast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    var toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast-" + type : "");
    toast.setAttribute("role", "status");

    var textSpan = document.createElement("span");
    textSpan.textContent = message;

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "إغلاق الإشعار");
    closeBtn.textContent = "×";

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    function removeToast() {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }

    closeBtn.addEventListener("click", removeToast);
    setTimeout(removeToast, 3500);
  }

  function initScrollReveal() {
    var elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initSocialLinks() {
    var waChannelLinks = document.querySelectorAll("[data-whatsapp-channel]");
    waChannelLinks.forEach(function (link) {
      if (DATA.SITE_CONFIG.whatsappChannelUrl) {
        link.href = DATA.SITE_CONFIG.whatsappChannelUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    });

    var ytLinks = document.querySelectorAll("[data-youtube-channel]");
    ytLinks.forEach(function (link) {
      var ytUrl = (DATA.SITE_CONFIG.youtubeUrl || "").trim();
      if (ytUrl) {
        link.href = ytUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.href = "#community";
        link.addEventListener("click", function (event) {
          if (!(DATA.SITE_CONFIG.youtubeUrl || "").trim()) {
            event.preventDefault();
            showToast("يمكنك إضافة رابط قناة اليوتيوب من لوحة الأدمن.", "info");
          }
        });
      }
    });
  }

  function isAdminSessionActive() {
    try {
      return sessionStorage.getItem("ayse_admin_session_v3") === "1";
    } catch (e) {
      return false;
    }
  }

  function updateAccountNavButton() {
    var user = global.AYSE_AUTH ? global.AYSE_AUTH.getCurrentUser() : null;
    var path = (window.location.pathname || "").toLowerCase();
    var isLoginPage = path.indexOf("login.html") !== -1;
    var isRegisterPage = path.indexOf("register.html") !== -1;
    var isAccountPage = path.indexOf("account.html") !== -1;

    document.querySelectorAll("[data-account-nav]").forEach(function (container) {
      if (user) {
        var firstName = String(user.name || "حسابي").trim().split(/\s+/)[0];
        var initial = firstName.charAt(0).toUpperCase();
        container.outerHTML =
          '<a href="account.html" class="account-nav-btn' + (isAccountPage ? " is-active" : "") + '" data-account-nav aria-label="حسابي: ' + escapeHtml(user.name) + '">' +
            '<span class="account-avatar-dot">' + escapeHtml(initial) + "</span>" +
            "<span>" + escapeHtml(firstName) + "</span>" +
          "</a>";
      } else {
        container.outerHTML =
          '<div class="auth-nav-group" data-account-nav>' +
            '<a href="login.html" class="auth-nav-login' + (isLoginPage ? " is-active" : "") + '">تسجيل الدخول</a>' +
            '<a href="register.html" class="auth-nav-register' + (isRegisterPage ? " is-active" : "") + '">إنشاء حساب</a>' +
          "</div>";
      }
    });
  }

  function createProductCardHTML(product) {
    var category = DATA.getCategoryById(product.category);
    var categoryName = category ? category.name : "كروشيه";
    var isFav = global.AYSE_AUTH ? global.AYSE_AUTH.isFavorite(product.id) : false;
    var adminBtn = isAdminSessionActive()
      ? '<button type="button" class="quick-edit-badge" data-quick-edit="' + escapeHtml(product.id) + '">تعديل سريع</button>'
      : "";

    var colors = Array.isArray(product.colors) && product.colors.length ? product.colors : [];
    var prepHtml = product.prepTime
      ? '<span class="meta-chip meta-chip-prep">' + escapeHtml(product.prepTime) + "</span>"
      : "";
    var colorCountHtml = colors.length
      ? '<span class="meta-chip">' + colors.length + " ألوان متاحة</span>"
      : "";

    var colorSelectHtml = colors.length
      ? '<select class="form-control product-color-select" data-card-color="' + escapeHtml(product.id) + '" aria-label="اختر اللون">' +
          colors.map(function (c) {
            return '<option value="' + escapeHtml(c) + '">اللون: ' + escapeHtml(c) + "</option>";
          }).join("") +
        "</select>"
      : "";

    var hasDiscount = Number(product.oldPrice) > Number(product.price);
    var oldPriceHtml = hasDiscount
      ? '<span class="product-old-price">' + Number(product.oldPrice).toLocaleString("en-US") + " " + escapeHtml(DATA.SITE_CONFIG.currencyLabel) + "</span>"
      : "";

    var inStock = product.inStock !== false;

    return (
      '<article class="product-card" data-product-id="' + escapeHtml(product.id) + '">' +
        '<div class="product-media">' +
          '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" decoding="async">' +
          '<span class="product-category-tag">' + escapeHtml(categoryName) + "</span>" +
          (product.featured ? '<span class="product-featured-tag">مميز</span>' : "") +
          '<button type="button" class="fav-btn' + (isFav ? " is-fav" : "") + '" data-toggle-fav="' + escapeHtml(product.id) + '" aria-label="' + (isFav ? "إزالة من المفضلة" : "إضافة للمفضلة") + '" title="المفضلة">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' +
          "</button>" +
          adminBtn +
        "</div>" +
        '<div class="product-body">' +
          '<h3 class="product-title">' + escapeHtml(product.name) + "</h3>" +
          ((prepHtml || colorCountHtml) ? '<div class="product-meta-chips">' + prepHtml + colorCountHtml + "</div>" : "") +
          '<p class="product-desc">' + escapeHtml(product.description) + "</p>" +
          colorSelectHtml +
          '<div class="product-price-row">' +
            '<div class="product-price-wrap">' +
              '<div class="product-price">' +
                Number(product.price).toLocaleString("en-US") +
                '<span class="product-currency">' + escapeHtml(DATA.SITE_CONFIG.currencyLabel) + "</span>" +
              "</div>" +
              oldPriceHtml +
            "</div>" +
            '<span class="product-stock' + (inStock ? "" : " is-out") + '">' + (inStock ? "متوفر للطلب" : "غير متوفر حالياً") + "</span>" +
          "</div>" +
          '<div class="product-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-add-to-cart="' + escapeHtml(product.id) + '"' + (inStock ? "" : " disabled") + ">" +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
              "<span>أضف للسلة</span>" +
            "</button>" +
            '<a href="reservation.html?product=' + encodeURIComponent(product.id) + '" class="btn btn-outline btn-sm">' +
              "<span>طلب / حجز</span>" +
            "</a>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function initGlobalCartAndFavButtons() {
    document.addEventListener("click", function (event) {
      var favBtn = event.target.closest("[data-toggle-fav]");
      if (favBtn && global.AYSE_AUTH) {
        var favId = favBtn.getAttribute("data-toggle-fav");
        var res = global.AYSE_AUTH.toggleFavorite(favId);
        if (res.requiresLogin) {
          showToast("سجّلي الدخول أولاً لحفظ المنتجات في مفضلتك.", "info");
          return;
        }
        favBtn.classList.toggle("is-fav", res.active);
        showToast(res.active ? "تمت إضافة القطعة إلى المفضلة." : "تمت إزالة القطعة من المفضلة.", "info");
        return;
      }

      var btn = event.target.closest("[data-add-to-cart]");
      if (!btn || !global.AYSE_CART) return;

      var productId = btn.getAttribute("data-add-to-cart");
      var product = DATA.getProductById(productId);
      if (!product) return;

      var card = btn.closest("[data-product-id]");
      var colorSelect = card ? card.querySelector('[data-card-color="' + productId + '"]') : null;
      var chosenColor = colorSelect ? colorSelect.value : "";

      global.AYSE_CART.addItem(productId, 1, chosenColor);
      showToast("تمت إضافة «" + product.name + "»" + (chosenColor ? " (" + chosenColor + ")" : "") + " إلى السلة.", "success");
    });
  }

  function initHomepageFeatured() {
    var grid = document.getElementById("featured-products-grid");
    if (!grid) return;

    var featured = DATA.getFeaturedProducts();
    grid.innerHTML = featured.map(createProductCardHTML).join("");
  }

  function initCatalogPage() {
    var categoriesGrid = document.getElementById("categories-grid");
    var productsGrid = document.getElementById("catalog-products-grid");
    if (!categoriesGrid || !productsGrid) return;

    var searchInput = document.getElementById("catalog-search");
    var categorySelect = document.getElementById("catalog-category-filter");
    var sortSelect = document.getElementById("catalog-sort");
    var resultsCountEl = document.getElementById("catalog-results-count");
    var activeFilterLabelEl = document.getElementById("catalog-active-label");
    var emptyStateEl = document.getElementById("catalog-empty-state");
    var resetBtn = document.getElementById("catalog-reset-btn");
    var showAllCatBtn = document.getElementById("show-all-categories-btn");

    var params = new URLSearchParams(window.location.search);
    var initialCategory = params.get("category") || "all";
    if (initialCategory !== "all" && !DATA.getCategoryById(initialCategory)) {
      initialCategory = "all";
    }

    var state = {
      category: initialCategory,
      search: "",
      sort: "default"
    };

    function syncCategoryDropdown() {
      categorySelect.innerHTML = '<option value="all">جميع الأقسام</option>' +
        DATA.CATEGORIES.map(function (cat) {
          return '<option value="' + escapeHtml(cat.id) + '">' + escapeHtml(cat.name) + "</option>";
        }).join("");
      if (state.category !== "all" && !DATA.getCategoryById(state.category)) {
        state.category = "all";
      }
      categorySelect.value = state.category;
    }

    syncCategoryDropdown();

    function renderCategoryCards() {
      categoriesGrid.innerHTML = DATA.CATEGORIES.map(function (cat) {
        var count = DATA.getProductsByCategory(cat.id).length;
        var isActive = state.category === cat.id;
        return (
          '<button type="button" class="category-card' + (isActive ? " is-active" : "") + '" data-category-card="' + escapeHtml(cat.id) + '">' +
            '<div class="category-card-media">' +
              '<img src="' + escapeHtml(cat.image) + '" alt="' + escapeHtml(cat.name) + '" decoding="async">' +
              '<span class="category-count-pill">' + count + " منتجات</span>" +
            "</div>" +
            '<div class="category-card-body">' +
              '<h2 class="category-card-title">' + escapeHtml(cat.name) + "</h2>" +
              '<p class="category-card-desc">' + escapeHtml(cat.description) + "</p>" +
            "</div>" +
          "</button>"
        );
      }).join("");

      if (showAllCatBtn) {
        showAllCatBtn.classList.toggle("btn-primary", state.category === "all");
        showAllCatBtn.classList.toggle("btn-outline", state.category !== "all");
      }
    }

    function applyFiltersAndRender() {
      var list = DATA.getProductsByCategory(state.category);
      var query = state.search.trim().toLowerCase();

      if (query) {
        list = list.filter(function (item) {
          var cat = DATA.getCategoryById(item.category);
          var catName = cat ? cat.name.toLowerCase() : "";
          return (
            item.name.toLowerCase().indexOf(query) !== -1 ||
            item.description.toLowerCase().indexOf(query) !== -1 ||
            catName.indexOf(query) !== -1
          );
        });
      }

      if (state.sort === "price-asc") {
        list.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === "price-desc") {
        list.sort(function (a, b) { return b.price - a.price; });
      }

      if (resultsCountEl) {
        resultsCountEl.textContent = "عدد المنتجات المعروضة: " + list.length;
      }

      if (activeFilterLabelEl) {
        var activeCat = DATA.getCategoryById(state.category);
        activeFilterLabelEl.textContent = activeCat ? "القسم الحالي: " + activeCat.name : "القسم الحالي: جميع الأقسام";
      }

      if (!list.length) {
        productsGrid.innerHTML = "";
        if (emptyStateEl) emptyStateEl.hidden = false;
      } else {
        if (emptyStateEl) emptyStateEl.hidden = true;
        productsGrid.innerHTML = list.map(createProductCardHTML).join("");
      }

      renderCategoryCards();
    }

    categoriesGrid.addEventListener("click", function (event) {
      var card = event.target.closest("[data-category-card]");
      if (!card) return;

      var selected = card.getAttribute("data-category-card");
      state.category = state.category === selected ? "all" : selected;
      categorySelect.value = state.category;
      applyFiltersAndRender();

      var controlsEl = document.getElementById("catalog-controls-anchor");
      if (controlsEl) {
        controlsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (showAllCatBtn) {
      showAllCatBtn.addEventListener("click", function () {
        state.category = "all";
        categorySelect.value = "all";
        applyFiltersAndRender();
      });
    }

    searchInput.addEventListener("input", function () {
      state.search = searchInput.value;
      applyFiltersAndRender();
    });

    categorySelect.addEventListener("change", function () {
      state.category = categorySelect.value;
      applyFiltersAndRender();
    });

    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      applyFiltersAndRender();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.category = "all";
        state.search = "";
        state.sort = "default";
        searchInput.value = "";
        categorySelect.value = "all";
        sortSelect.value = "default";
        applyFiltersAndRender();
      });
    }

    applyFiltersAndRender();

    window.addEventListener("ayse:data-synced", function () {
      syncCategoryDropdown();
      applyFiltersAndRender();
    });
    window.addEventListener("ayse:favorites-changed", applyFiltersAndRender);
    window.addEventListener("ayse:auth-changed", applyFiltersAndRender);
  }

  function getCleanWhatsAppNumber() {
    var raw = (DATA.SITE_CONFIG.whatsappNumber || "").trim();
    var digits = raw.replace(/[^\d]/g, "");
    if (!digits) return "";
    if (digits.indexOf("00") === 0) {
      digits = digits.slice(2);
    }
    if (/^01[0125]\d{8}$/.test(digits)) {
      digits = "2" + digits;
    }
    return digits;
  }

  function isWhatsAppConfigured() {
    var clean = getCleanWhatsAppNumber();
    return clean.length >= 8;
  }

  function buildWhatsAppUrl(message) {
    var cleanNumber = getCleanWhatsAppNumber();
    if (!cleanNumber) return "";
    return "https://wa.me/" + cleanNumber + "?text=" + encodeURIComponent(message);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function prefillCustomerFields(fieldIds) {
    if (!global.AYSE_AUTH) return;
    var user = global.AYSE_AUTH.getCurrentUser();
    if (!user) return;

    var nameEl = document.getElementById(fieldIds.name);
    var phoneEl = document.getElementById(fieldIds.phone);
    var addrEl = document.getElementById(fieldIds.address);

    if (nameEl && !nameEl.value.trim() && user.name) nameEl.value = user.name;
    if (phoneEl && !phoneEl.value.trim() && user.phone) phoneEl.value = user.phone;
    if (addrEl && !addrEl.value.trim() && user.address) addrEl.value = user.address;
  }

  function validateCustomerFields(fieldIds) {
    var isValid = true;
    var values = {};

    function setFieldError(inputEl, message) {
      var wrapper = inputEl.closest(".form-field");
      var errorEl = wrapper ? wrapper.querySelector(".form-error") : null;
      if (wrapper) {
        wrapper.classList.toggle("has-error", Boolean(message));
      }
      if (errorEl) {
        errorEl.textContent = message || "";
      }
      if (message) {
        isValid = false;
      }
    }

    var nameInput = document.getElementById(fieldIds.name);
    var phoneInput = document.getElementById(fieldIds.phone);
    var addressInput = document.getElementById(fieldIds.address);
    var notesInput = document.getElementById(fieldIds.notes);

    if (nameInput) {
      var nameVal = nameInput.value.trim();
      if (nameVal.length < 3) {
        setFieldError(nameInput, "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).");
      } else {
        setFieldError(nameInput, "");
      }
      values.name = nameVal;
    }

    if (phoneInput) {
      var phoneVal = phoneInput.value.trim();
      var digitsOnly = phoneVal.replace(/[\s\-+()]/g, "");
      if (!/^\d{10,15}$/.test(digitsOnly)) {
        setFieldError(phoneInput, "يرجى إدخال رقم هاتف صحيح مكون من 10 إلى 15 رقماً.");
      } else {
        setFieldError(phoneInput, "");
      }
      values.phone = phoneVal;
    }

    if (addressInput) {
      var addressVal = addressInput.value.trim();
      if (addressVal.length < 8) {
        setFieldError(addressInput, "يرجى إدخال عنوان التوصيل بالتفصيل (المحافظة / المنطقة / الشارع).");
      } else {
        setFieldError(addressInput, "");
      }
      values.address = addressVal;
    }

    if (notesInput) {
      values.notes = notesInput.value.trim();
    }

    return {
      isValid: isValid,
      values: values
    };
  }

  function applyDynamicBranding() {
    var cfg = DATA.SITE_CONFIG;
    if (DATA.applyThemeVariables) {
      DATA.applyThemeVariables(cfg);
    }

    var annBar = document.getElementById("site-announcement-bar");
    if (annBar) {
      var showAnn = cfg.announcementEnabled !== false && Boolean((cfg.announcementText || "").trim());
      annBar.hidden = !showAnn;
      annBar.textContent = cfg.announcementText || "";
    }

    document.querySelectorAll("[data-brand-logo]").forEach(function (img) {
      if (cfg.logoPath) img.src = cfg.logoPath;
    });

    document.querySelectorAll("[data-profile-image]").forEach(function (img) {
      if (cfg.profileImagePath) img.src = cfg.profileImagePath;
    });

    document.querySelectorAll("[data-brand-name]").forEach(function (el) {
      if (cfg.brandName) el.textContent = cfg.brandName;
    });

    document.querySelectorAll("[data-owner-name]").forEach(function (el) {
      if (cfg.ownerName) el.textContent = cfg.ownerName;
    });

    document.querySelectorAll("[data-owner-en]").forEach(function (el) {
      if (cfg.ownerNameEn) el.textContent = cfg.ownerNameEn;
    });

    var heroBadgeEl = document.getElementById("hero-badge-text");
    if (heroBadgeEl && cfg.heroBadge) heroBadgeEl.textContent = cfg.heroBadge;

    var heroTitleEl = document.getElementById("hero-title");
    if (heroTitleEl && cfg.heroTitle) heroTitleEl.textContent = cfg.heroTitle;

    var heroBrandLineEl = document.getElementById("hero-brand-line");
    if (heroBrandLineEl && cfg.heroBrandLine) heroBrandLineEl.textContent = cfg.heroBrandLine;

    var heroDescEl = document.getElementById("hero-description");
    if (heroDescEl && cfg.heroDescription) heroDescEl.textContent = cfg.heroDescription;

    var heroCtaEl = document.getElementById("hero-cta-text");
    if (heroCtaEl && cfg.heroCtaText) heroCtaEl.textContent = cfg.heroCtaText;

    [1, 2, 3].forEach(function (idx) {
      var tEl = document.querySelector('[data-pillar-title="' + idx + '"]');
      var dEl = document.querySelector('[data-pillar-desc="' + idx + '"]');
      if (tEl && cfg["pillar" + idx + "Title"]) tEl.textContent = cfg["pillar" + idx + "Title"];
      if (dEl && cfg["pillar" + idx + "Desc"]) dEl.textContent = cfg["pillar" + idx + "Desc"];
    });

    var extraLinks = [
      { key: "instagramUrl", label: "إنستغرام" },
      { key: "facebookUrl", label: "فيسبوك" },
      { key: "tiktokUrl", label: "تيك توك" }
    ];
    document.querySelectorAll(".site-footer .footer-grid > div:last-child .footer-links").forEach(function (ul) {
      ul.querySelectorAll("[data-dynamic-social]").forEach(function (el) { el.remove(); });
      extraLinks.forEach(function (item) {
        var url = (cfg[item.key] || "").trim();
        if (!url) return;
        var li = document.createElement("li");
        li.setAttribute("data-dynamic-social", item.key);
        var a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = item.label;
        li.appendChild(a);
        ul.appendChild(li);
      });
    });
  }

  function initAdminFloatingBar() {
    var existing = document.getElementById("admin-floating-bar");
    if (existing) existing.remove();

    if (!isAdminSessionActive() || document.getElementById("admin-page-root")) return;

    var bar = document.createElement("div");
    bar.id = "admin-floating-bar";
    bar.className = "admin-floating-bar";
    bar.innerHTML =
      "<span>وضع الأدمن نشط</span>" +
      '<a href="admin.html" class="btn btn-primary btn-sm">لوحة الأدمن</a>' +
      '<button type="button" id="floating-admin-logout" class="btn btn-outline btn-sm">خروج</button>';
    document.body.appendChild(bar);

    document.getElementById("floating-admin-logout").addEventListener("click", function () {
      sessionStorage.removeItem("ayse_admin_session_v3");
      bar.remove();
      document.querySelectorAll("[data-quick-edit]").forEach(function (b) { b.remove(); });
      showToast("تم الخروج من وضع الأدمن.", "info");
    });
  }

  function compressQuickImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("يرجى اختيار صورة صالحة."));
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxSide = 680;
          var w = img.width;
          var h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = function () { reject(new Error("تعذر قراءة الصورة.")); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function initQuickEditModal() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-quick-edit]");
      if (!btn || !isAdminSessionActive()) return;
      var pid = btn.getAttribute("data-quick-edit");
      var product = DATA.getProductById(pid);
      if (!product) return;

      var oldModal = document.getElementById("quick-edit-modal");
      if (oldModal) oldModal.remove();

      var modal = document.createElement("div");
      modal.id = "quick-edit-modal";
      modal.className = "quick-edit-backdrop";
      modal.innerHTML =
        '<div class="quick-edit-dialog" role="dialog" aria-modal="true" aria-label="تعديل سريع للمنتج">' +
          '<div class="panel-title">' +
            '<span>تعديل سريع: ' + escapeHtml(product.name) + "</span>" +
            '<button type="button" id="qe-close" class="toast-close" aria-label="إغلاق">×</button>' +
          "</div>" +
          '<form id="qe-form" class="form-stack">' +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-name">اسم المنتج</label>' +
              '<input id="qe-name" type="text" class="form-control" value="' + escapeHtml(product.name) + '" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-price">السعر (ج.م)</label>' +
              '<input id="qe-price" type="number" min="1" step="1" class="form-control" value="' + Number(product.price) + '" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-desc">الوصف</label>' +
              '<textarea id="qe-desc" class="form-control" required>' + escapeHtml(product.description) + "</textarea>" +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label">صورة المنتج</label>' +
              '<div class="admin-image-preview-row">' +
                '<img id="qe-preview" src="' + escapeHtml(product.image) + '" alt="" class="admin-thumb">' +
                '<label class="btn btn-outline btn-sm" for="qe-file" style="cursor:pointer;">' +
                  "اختيار صورة جديدة" +
                  '<input id="qe-file" type="file" accept="image/*" hidden>' +
                "</label>" +
              "</div>" +
            "</div>" +
            '<div class="summary-action-row">' +
              '<button type="submit" class="btn btn-primary">حفظ التعديل فوراً</button>' +
              '<a href="admin.html" class="btn btn-outline">فتح لوحة الأدمن الكاملة</a>' +
            "</div>" +
          "</form>" +
        "</div>";

      document.body.appendChild(modal);

      var nextImage = product.image;
      document.getElementById("qe-close").addEventListener("click", function () { modal.remove(); });
      modal.addEventListener("click", function (e) { if (e.target === modal) modal.remove(); });

      document.getElementById("qe-file").addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        compressQuickImage(file).then(function (dataUrl) {
          nextImage = dataUrl;
          document.getElementById("qe-preview").src = dataUrl;
        }).catch(function (err) {
          showToast(err.message, "error");
        });
      });

      document.getElementById("qe-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var nextName = document.getElementById("qe-name").value.trim();
        var nextPrice = Number(document.getElementById("qe-price").value);
        var nextDesc = document.getElementById("qe-desc").value.trim();
        if (!nextName || !nextPrice || nextPrice <= 0 || !nextDesc) {
          showToast("يرجى إدخال البيانات بشكل صحيح.", "error");
          return;
        }
        var updatedList = DATA.PRODUCTS.map(function (item) {
          if (item.id === pid) {
            return Object.assign({}, item, {
              name: nextName,
              price: nextPrice,
              description: nextDesc,
              image: nextImage
            });
          }
          return item;
        });
        DATA.saveOverrides(DATA.SITE_CONFIG, DATA.CATEGORIES, updatedList);
        if (DATA.isAnyCloudConfigured && DATA.isAnyCloudConfigured() && DATA.pushToCloud) {
          DATA.pushToCloud().catch(function () { /* ignore background cloud error */ });
        }
        initHomepageFeatured();
        if (document.getElementById("catalog-products-grid")) {
          var searchEl = document.getElementById("catalog-search");
          if (searchEl) searchEl.dispatchEvent(new Event("input"));
        }
        modal.remove();
        showToast("تم تعديل المنتج وحفظه فوراً.", "success");
      });
    });
  }

  function initSecretAdminTrigger() {
    if (document.getElementById("admin-page-root")) return;

    document.addEventListener("keydown", function (event) {
      if (event.altKey && event.shiftKey && (event.key === "A" || event.key === "a" || event.code === "KeyA")) {
        window.location.href = "admin.html";
      }
    });
  }

  /**
   * مكون اختيار طريقة الدفع: فودافون كاش / اتصالات كاش / طلب عبر واتساب / عند الاستلام
   */
  function initPaymentSelector(containerId, infoBoxId, radioName) {
    var container = document.getElementById(containerId);
    var infoBox = document.getElementById(infoBoxId);
    if (!container) {
      return {
        getSelectedMethod: function () {
          return { code: "whatsapp_direct", label: "طلب مباشر عبر واتساب", walletNumber: "", transferRef: "" };
        }
      };
    }

    var cfg = DATA.SITE_CONFIG;
    var methods = [
      {
        code: "vodafone_cash",
        label: "فودافون كاش",
        sub: "تحويل فوري عبر محفظة فودافون كاش",
        badgeClass: "pay-badge-vf",
        badgeText: "VF Cash",
        wallet: (cfg.vodafoneCashNumber || "").trim()
      },
      {
        code: "etisalat_cash",
        label: "اتصالات كاش",
        sub: "تحويل فوري عبر محفظة اتصالات كاش",
        badgeClass: "pay-badge-et",
        badgeText: "e& Cash",
        wallet: (cfg.etisalatCashNumber || "").trim()
      }
    ];

    if (cfg.whatsappDirectEnabled !== false) {
      methods.push({
        code: "whatsapp_direct",
        label: "الطلب عبر واتساب",
        sub: "إرسال الطلب والاتفاق على الدفع والتفاصيل بالواتس",
        badgeClass: "pay-badge-wa",
        badgeText: "WhatsApp",
        wallet: ""
      });
    }

    if (cfg.codEnabled !== false) {
      methods.push({
        code: "cod",
        label: "الدفع عند الاستلام",
        sub: "ادفعي نقداً للمندوب عند استلام طلبك",
        badgeClass: "pay-badge-cod",
        badgeText: "COD",
        wallet: ""
      });
    }

    var defaultCode = "vodafone_cash";
    var refInputId = containerId + "-transfer-ref";

    container.innerHTML = methods.map(function (m) {
      var checkedAttr = m.code === defaultCode ? " checked" : "";
      return (
        '<label class="payment-option' + (m.code === defaultCode ? " is-selected" : "") + '" data-pay-card="' + escapeHtml(m.code) + '">' +
          '<input type="radio" name="' + escapeHtml(radioName) + '" value="' + escapeHtml(m.code) + '"' + checkedAttr + ">" +
          '<div class="payment-option-body">' +
            '<div class="payment-option-top">' +
              '<span class="payment-option-title">' + escapeHtml(m.label) + "</span>" +
              '<span class="payment-badge ' + escapeHtml(m.badgeClass) + '">' + escapeHtml(m.badgeText) + "</span>" +
            "</div>" +
            '<span class="payment-option-sub">' + escapeHtml(m.sub) + "</span>" +
          "</div>" +
        "</label>"
      );
    }).join("");

    function getSelected() {
      var checked = container.querySelector('input[name="' + radioName + '"]:checked');
      var code = checked ? checked.value : defaultCode;
      return methods.find(function (m) { return m.code === code; }) || methods[0];
    }

    function updateInfoBox() {
      var sel = getSelected();
      container.querySelectorAll("[data-pay-card]").forEach(function (card) {
        card.classList.toggle("is-selected", card.getAttribute("data-pay-card") === sel.code);
      });

      if (!infoBox) return;

      if (sel.code === "whatsapp_direct") {
        infoBox.className = "payment-info-box";
        infoBox.innerHTML =
          "<p>سيتم إرسال طلبك مباشرة عبر <strong>واتساب</strong> لمراجعة تفاصيل الكروشيه والألوان والاتفاق على طريقة الدفع والتوصيل.</p>";
        return;
      }

      if (sel.code === "cod") {
        infoBox.className = "payment-info-box";
        infoBox.innerHTML =
          "<p>سيتم تحصيل قيمة الطلب نقداً عند الاستلام بعد تأكيد تفاصيل الشحن معك عبر واتساب.</p>";
        return;
      }

      var instructions = cfg.paymentInstructions || "حوّل المبلغ ثم أرسل صورة التحويل على واتساب أو اكتب رقم المحفظة المحوّل منها بالأسفل.";
      var walletRowHtml = sel.wallet
        ? (function () {
            var cleanWallet = sel.wallet.replace(/[^\d]/g, "");
            var dialHref = sel.code === "vodafone_cash"
              ? "tel:*9*7*" + cleanWallet + "%23"
              : "tel:*777%23";
            var dialLabel = sel.code === "vodafone_cash" ? "تحويل سريع (*9*)" : "كود التحويل (*777#)";
            return (
              '<div class="wallet-box-row">' +
                "<div><strong>رقم محفظة " + escapeHtml(sel.label) + ':</strong> <span class="wallet-number" dir="ltr">' + escapeHtml(sel.wallet) + "</span></div>" +
                '<div class="summary-action-row">' +
                  '<button type="button" class="btn btn-outline btn-sm" data-copy-wallet="' + escapeHtml(sel.wallet) + '">نسخ الرقم</button>' +
                  '<a href="' + escapeHtml(dialHref) + '" class="btn btn-secondary btn-sm">' + escapeHtml(dialLabel) + "</a>" +
                "</div>" +
              "</div>"
            );
          })()
        : "<p>اخترت الدفع عبر <strong>" + escapeHtml(sel.label) + "</strong>. سيصلك رقم المحفظة فور إرسال الطلب عبر واتساب.</p>";

      infoBox.className = "payment-info-box is-wallet";
      infoBox.innerHTML =
        walletRowHtml +
        "<p>" + escapeHtml(instructions) + "</p>" +
        '<div class="form-field" style="margin-top:10px;">' +
          '<label class="form-label" for="' + escapeHtml(refInputId) + '" style="font-size:0.84rem;">رقم المحفظة المحوّل منها أو رقم العملية (اختياري)</label>' +
          '<input id="' + escapeHtml(refInputId) + '" type="text" class="form-control" dir="ltr" placeholder="مثال: 010XXXXXXXX أو كود العملية">' +
        "</div>";
    }

    container.addEventListener("change", updateInfoBox);
    if (infoBox) {
      infoBox.addEventListener("click", function (event) {
        var copyBtn = event.target.closest("[data-copy-wallet]");
        if (!copyBtn) return;
        var num = copyBtn.getAttribute("data-copy-wallet");
        copyTextToClipboard(num).then(function (ok) {
          if (ok) showToast("تم نسخ رقم المحفظة: " + num, "success");
        });
      });
    }

    updateInfoBox();

    return {
      getSelectedMethod: function () {
        var sel = getSelected();
        var refEl = document.getElementById(refInputId);
        return {
          code: sel.code,
          label: sel.label,
          walletNumber: sel.wallet,
          transferRef: refEl ? refEl.value.trim() : ""
        };
      }
    };
  }

  function initFooterYear() {
    var yearEls = document.querySelectorAll("[data-current-year]");
    var year = new Date().getFullYear();
    yearEls.forEach(function (el) {
      el.textContent = String(year);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPageLoader();
    applyDynamicBranding();
    updateAccountNavButton();
    initNavigation();
    initSocialLinks();
    initGlobalCartAndFavButtons();
    initHomepageFeatured();
    initCatalogPage();
    initAdminFloatingBar();
    initQuickEditModal();
    initSecretAdminTrigger();
    initScrollReveal();
    initFooterYear();

    if (DATA.syncFromCloud) {
      DATA.syncFromCloud();
    }

    window.addEventListener("ayse:auth-changed", updateAccountNavButton);
    window.addEventListener("ayse:favorites-changed", initHomepageFeatured);
    window.addEventListener("ayse:data-synced", function () {
      applyDynamicBranding();
      initSocialLinks();
      initHomepageFeatured();
    });
  });

  global.AYSE_UI = {
    escapeHtml: escapeHtml,
    showToast: showToast,
    applyDynamicBranding: applyDynamicBranding,
    updateAccountNavButton: updateAccountNavButton,
    initAdminFloatingBar: initAdminFloatingBar,
    createProductCardHTML: createProductCardHTML,
    isWhatsAppConfigured: isWhatsAppConfigured,
    buildWhatsAppUrl: buildWhatsAppUrl,
    copyTextToClipboard: copyTextToClipboard,
    prefillCustomerFields: prefillCustomerFields,
    validateCustomerFields: validateCustomerFields,
    initPaymentSelector: initPaymentSelector
  };
})(window);
