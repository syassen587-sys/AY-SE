/**
 * ==========================================================================
 * AY SE — Shopping Cart System (localStorage Persistence + Color Options)
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var STORAGE_KEY = "ayse_shopping_cart_v1";
  var DATA = global.AYSE_DATA;

  function readRawCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (e) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // ignore private browsing quota issues
    }
    updateCartBadges();
  }

  function itemKey(id, color) {
    return id + "::" + String(color || "");
  }

  function getCart() {
    var rawItems = readRawCart();
    var validItems = [];

    rawItems.forEach(function (entry) {
      if (!entry || !entry.id) return;
      var product = DATA.getProductById(entry.id);
      if (!product) return;
      var qty = Math.max(1, Math.min(99, parseInt(entry.quantity, 10) || 1));
      validItems.push({
        id: product.id,
        color: entry.color || "",
        key: itemKey(product.id, entry.color || ""),
        quantity: qty,
        product: product
      });
    });

    return validItems;
  }

  function addItem(productId, quantity, color) {
    var product = DATA.getProductById(productId);
    if (!product) return false;

    var chosenColor = String(color || (Array.isArray(product.colors) && product.colors[0]) || "").trim();
    var qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);
    var current = getCart().map(function (item) {
      return { id: item.id, color: item.color, quantity: item.quantity };
    });

    var existing = current.find(function (item) {
      return item.id === productId && String(item.color || "") === chosenColor;
    });

    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + qtyToAdd);
    } else {
      current.push({ id: productId, color: chosenColor, quantity: Math.min(99, qtyToAdd) });
    }

    saveCart(current);
    bumpBadges();
    return true;
  }

  function updateQuantity(entryKeyOrId, newQuantity) {
    var qty = parseInt(newQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return removeItem(entryKeyOrId);
    }

    var current = getCart().map(function (item) {
      var match = item.key === entryKeyOrId || item.id === entryKeyOrId;
      return {
        id: item.id,
        color: item.color,
        quantity: match ? Math.min(99, qty) : item.quantity
      };
    });

    saveCart(current);
    return true;
  }

  function removeItem(entryKeyOrId) {
    var filtered = getCart()
      .filter(function (item) {
        return item.key !== entryKeyOrId && item.id !== entryKeyOrId;
      })
      .map(function (item) {
        return { id: item.id, color: item.color, quantity: item.quantity };
      });

    saveCart(filtered);
    return true;
  }

  function clearCart() {
    saveCart([]);
  }

  function getCartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  function getCartSubtotal() {
    return getCart().reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
  }

  function updateCartBadges() {
    var totalCount = getCartCount();
    var badges = document.querySelectorAll("[data-cart-badge]");
    badges.forEach(function (badge) {
      badge.textContent = String(totalCount);
      badge.classList.toggle("is-empty", totalCount === 0);
    });
  }

  function bumpBadges() {
    var badges = document.querySelectorAll("[data-cart-badge]");
    badges.forEach(function (badge) {
      badge.classList.remove("is-bump");
      void badge.offsetWidth;
      badge.classList.add("is-bump");
      setTimeout(function () {
        badge.classList.remove("is-bump");
      }, 300);
    });
  }

  function renderCartPage() {
    var root = document.getElementById("cart-page-root");
    if (!root) return;

    var items = getCart();
    var emptyEl = document.getElementById("cart-empty-state");
    var contentEl = document.getElementById("cart-content-layout");
    var listEl = document.getElementById("cart-items-list");
    var countEl = document.getElementById("cart-summary-count");
    var subtotalEl = document.getElementById("cart-summary-subtotal");
    var totalEl = document.getElementById("cart-summary-total");
    var escapeHtml = global.AYSE_UI ? global.AYSE_UI.escapeHtml : function (s) { return String(s); };

    if (!items.length) {
      if (emptyEl) emptyEl.hidden = false;
      if (contentEl) contentEl.hidden = true;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (contentEl) contentEl.hidden = false;

    listEl.innerHTML = items.map(function (entry) {
      var p = entry.product;
      var lineTotal = p.price * entry.quantity;
      var colorBadge = entry.color
        ? '<span class="meta-chip" style="margin-inline-start:6px;">اللون: ' + escapeHtml(entry.color) + "</span>"
        : "";
      return (
        '<article class="cart-item" data-cart-row="' + escapeHtml(entry.key) + '">' +
          '<img class="cart-item-img" src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">' +
          '<div class="cart-item-info">' +
            "<h3>" + escapeHtml(p.name) + " " + colorBadge + "</h3>" +
            '<p class="cart-item-unit">سعر الوحدة: ' + DATA.formatPrice(p.price) + "</p>" +
            '<div class="cart-item-controls">' +
              '<div class="qty-control" role="group" aria-label="التحكم في الكمية">' +
                '<button type="button" class="qty-btn" data-qty-dec="' + escapeHtml(entry.key) + '" aria-label="تقليل الكمية">−</button>' +
                '<span class="qty-value">' + entry.quantity + "</span>" +
                '<button type="button" class="qty-btn" data-qty-inc="' + escapeHtml(entry.key) + '" aria-label="زيادة الكمية">+</button>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="cart-item-right">' +
            '<div class="cart-item-subtotal">' + DATA.formatPrice(lineTotal) + "</div>" +
            '<button type="button" class="remove-item-btn" data-remove-item="' + escapeHtml(entry.key) + '">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>' +
              "<span>حذف</span>" +
            "</button>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    var totalQty = getCartCount();
    var subtotal = getCartSubtotal();

    if (countEl) countEl.textContent = totalQty + (totalQty === 1 ? " قطعة" : " قطع");
    if (subtotalEl) subtotalEl.textContent = DATA.formatPrice(subtotal);
    if (totalEl) totalEl.textContent = DATA.formatPrice(subtotal);
  }

  function initCartPageEvents() {
    var root = document.getElementById("cart-page-root");
    if (!root) return;

    root.addEventListener("click", function (event) {
      var incBtn = event.target.closest("[data-qty-inc]");
      if (incBtn) {
        var keyInc = incBtn.getAttribute("data-qty-inc");
        var current = getCart().find(function (i) { return i.key === keyInc; });
        if (current) {
          updateQuantity(keyInc, current.quantity + 1);
          renderCartPage();
        }
        return;
      }

      var decBtn = event.target.closest("[data-qty-dec]");
      if (decBtn) {
        var keyDec = decBtn.getAttribute("data-qty-dec");
        var item = getCart().find(function (i) { return i.key === keyDec; });
        if (item) {
          updateQuantity(keyDec, item.quantity - 1);
          renderCartPage();
        }
        return;
      }

      var removeBtn = event.target.closest("[data-remove-item]");
      if (removeBtn) {
        var keyRem = removeBtn.getAttribute("data-remove-item");
        var targetItem = getCart().find(function (i) { return i.key === keyRem; });
        removeItem(keyRem);
        renderCartPage();
        if (global.AYSE_UI && targetItem) {
          global.AYSE_UI.showToast("تم حذف «" + targetItem.product.name + "» من السلة.", "info");
        }
      }
    });

    var clearBtn = document.getElementById("clear-cart-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (!getCart().length) return;
        clearCart();
        renderCartPage();
        if (global.AYSE_UI) {
          global.AYSE_UI.showToast("تم تفريغ عربة التسوق.", "info");
        }
      });
    }

    renderCartPage();
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateCartBadges();
    initCartPageEvents();
  });

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) {
      updateCartBadges();
      renderCartPage();
    }
  });

  window.addEventListener("ayse:data-synced", function () {
    updateCartBadges();
    renderCartPage();
  });

  global.AYSE_CART = {
    getCart: getCart,
    addItem: addItem,
    updateQuantity: updateQuantity,
    removeItem: removeItem,
    clearCart: clearCart,
    getCartCount: getCartCount,
    getCartSubtotal: getCartSubtotal,
    updateCartBadges: updateCartBadges,
    renderCartPage: renderCartPage
  };
})(window);
