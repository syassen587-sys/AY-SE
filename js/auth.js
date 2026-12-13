/**
 * ==========================================================================
 * AY SE — Customer Accounts, Favorites & Orders History System
 * ==========================================================================
 * يدعم تسجيل الحساب، تسجيل الدخول، حفظ العنوان، المفضلة، وسجل الطلبات.
 */

(function (global) {
  "use strict";

  var USERS_KEY = "ayse_crochet_users_v1";
  var SESSION_KEY = "ayse_crochet_user_session_v1";
  var ORDERS_KEY = "ayse_crochet_orders_v1";
  var DATA = global.AYSE_DATA;

  var ORDER_STATUSES = [
    { id: "pending_admin", label: "بانتظار موافقة الأدمن", badge: "status-pending" },
    { id: "approved", label: "تمت الموافقة على الطلب", badge: "status-approved" },
    { id: "rejected", label: "تم رفض الطلب", badge: "status-rejected" },
    { id: "crafting", label: "جاري شغل الكروشيه", badge: "status-crafting" },
    { id: "shipped", label: "تم الشحن", badge: "status-shipped" },
    { id: "completed", label: "تم التسليم", badge: "status-completed" }
  ];

  function normalizePhone(raw) {
    var digits = String(raw || "").replace(/[^\d]/g, "");
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (/^201[0125]\d{8}$/.test(digits)) digits = digits.slice(1);
    return digits;
  }

  function normalizeEmail(raw) {
    return String(raw || "").trim().toLowerCase();
  }

  function hashSecret(str) {
    var h = 2166136261;
    var input = "ayse_salt_" + String(str || "");
    for (var i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return "usr_" + (h >>> 0).toString(16);
  }

  function readArray(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeArray(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      // ignore storage errors
    }
  }

  function getUsersRaw() {
    return readArray(USERS_KEY);
  }

  function saveUsersRaw(users) {
    writeArray(USERS_KEY, users);
  }

  function getOrdersRaw() {
    return readArray(ORDERS_KEY);
  }

  function saveOrdersRaw(orders) {
    writeArray(ORDERS_KEY, orders);
  }

  function getCurrentUserId() {
    try {
      return localStorage.getItem(SESSION_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function setCurrentUserId(userId) {
    try {
      if (userId) {
        localStorage.setItem(SESSION_KEY, userId);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {
      // ignore
    }
    global.dispatchEvent(new CustomEvent("ayse:auth-changed", { detail: { user: getCurrentUser() } }));
  }

  function sanitizeUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email || "",
      address: u.address || "",
      favorites: Array.isArray(u.favorites) ? u.favorites.slice() : [],
      createdAt: u.createdAt || ""
    };
  }

  function getCurrentUser() {
    var uid = getCurrentUserId();
    if (!uid) return null;
    var users = getUsersRaw();
    var found = users.find(function (u) { return u.id === uid; });
    return sanitizeUser(found);
  }

  function syncAuthToCloudBackground() {
    if (DATA && DATA.isAnyCloudConfigured && DATA.isAnyCloudConfigured() && DATA.pushToCloud) {
      DATA.pushToCloud().catch(function () { /* ignore background cloud error */ });
    }
  }

  function register(input) {
    var name = String(input.name || "").trim();
    var phone = normalizePhone(input.phone);
    var email = normalizeEmail(input.email);
    var password = String(input.password || "").trim();
    var address = String(input.address || "").trim();

    if (name.length < 3) {
      return { ok: false, error: "يرجى كتابة الاسم الكامل (3 أحرف على الأقل)." };
    }
    if (!/^\d{10,15}$/.test(phone)) {
      return { ok: false, error: "يرجى إدخال رقم موبايل صحيح (10 إلى 15 رقماً)." };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "صيغة البريد الإلكتروني غير صحيحة." };
    }
    if (password.length < 4) {
      return { ok: false, error: "كلمة المرور يجب أن تكون 4 أحرف أو أرقام على الأقل." };
    }

    var users = getUsersRaw();
    var duplicatePhone = users.some(function (u) { return normalizePhone(u.phone) === phone; });
    if (duplicatePhone) {
      return { ok: false, error: "يوجد حساب مسجل بهذا الرقم بالفعل. يمكنك تسجيل الدخول مباشرة." };
    }
    if (email) {
      var duplicateEmail = users.some(function (u) { return u.email && normalizeEmail(u.email) === email; });
      if (duplicateEmail) {
        return { ok: false, error: "هذا البريد الإلكتروني مسجل بالفعل." };
      }
    }

    var newUser = {
      id: "u-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      name: name,
      phone: phone,
      email: email,
      address: address,
      passwordHash: hashSecret(password),
      favorites: [],
      createdAt: new Date().toISOString()
    };

    users.unshift(newUser);
    saveUsersRaw(users);
    setCurrentUserId(newUser.id);
    syncAuthToCloudBackground();

    return { ok: true, user: sanitizeUser(newUser) };
  }

  function login(identifier, password) {
    var idRaw = String(identifier || "").trim();
    var pass = String(password || "").trim();

    if (!idRaw || !pass) {
      return { ok: false, error: "يرجى إدخال رقم الهاتف أو البريد وكلمة المرور." };
    }

    var phoneAttempt = normalizePhone(idRaw);
    var emailAttempt = normalizeEmail(idRaw);
    var hash = hashSecret(pass);
    var users = getUsersRaw();

    var found = users.find(function (u) {
      var matchId =
        (phoneAttempt && normalizePhone(u.phone) === phoneAttempt) ||
        (emailAttempt && u.email && normalizeEmail(u.email) === emailAttempt);
      return matchId && u.passwordHash === hash;
    });

    if (!found) {
      return { ok: false, error: "بيانات الدخول غير صحيحة. تأكد من الرقم/البريد وكلمة المرور." };
    }

    setCurrentUserId(found.id);
    return { ok: true, user: sanitizeUser(found) };
  }

  function logout() {
    setCurrentUserId("");
  }

  function updateProfile(updates) {
    var uid = getCurrentUserId();
    if (!uid) return { ok: false, error: "يجب تسجيل الدخول أولاً." };

    var name = String(updates.name || "").trim();
    var phone = normalizePhone(updates.phone);
    var email = normalizeEmail(updates.email);
    var address = String(updates.address || "").trim();
    var newPass = String(updates.newPassword || "").trim();

    if (name.length < 3) return { ok: false, error: "الاسم يجب أن يكون 3 أحرف على الأقل." };
    if (!/^\d{10,15}$/.test(phone)) return { ok: false, error: "رقم الهاتف غير صحيح." };
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "البريد الإلكتروني غير صحيح." };
    if (newPass && newPass.length < 4) return { ok: false, error: "كلمة المرور الجديدة 4 أحرف على الأقل." };

    var users = getUsersRaw();
    var conflict = users.some(function (u) {
      return u.id !== uid && (normalizePhone(u.phone) === phone || (email && u.email && normalizeEmail(u.email) === email));
    });
    if (conflict) {
      return { ok: false, error: "رقم الهاتف أو البريد مستخدم في حساب آخر." };
    }

    var updatedUser = null;
    users = users.map(function (u) {
      if (u.id !== uid) return u;
      updatedUser = Object.assign({}, u, {
        name: name,
        phone: phone,
        email: email,
        address: address,
        passwordHash: newPass ? hashSecret(newPass) : u.passwordHash
      });
      return updatedUser;
    });

    saveUsersRaw(users);
    syncAuthToCloudBackground();
    global.dispatchEvent(new CustomEvent("ayse:auth-changed", { detail: { user: sanitizeUser(updatedUser) } }));
    return { ok: true, user: sanitizeUser(updatedUser) };
  }

  function toggleFavorite(productId) {
    var uid = getCurrentUserId();
    if (!uid) {
      return { ok: false, requiresLogin: true };
    }

    var users = getUsersRaw();
    var isNowFav = false;
    users = users.map(function (u) {
      if (u.id !== uid) return u;
      var favs = Array.isArray(u.favorites) ? u.favorites.slice() : [];
      var idx = favs.indexOf(productId);
      if (idx === -1) {
        favs.push(productId);
        isNowFav = true;
      } else {
        favs.splice(idx, 1);
        isNowFav = false;
      }
      return Object.assign({}, u, { favorites: favs });
    });

    saveUsersRaw(users);
    syncAuthToCloudBackground();
    global.dispatchEvent(new CustomEvent("ayse:favorites-changed", { detail: { productId: productId, active: isNowFav } }));
    return { ok: true, active: isNowFav };
  }

  function isFavorite(productId) {
    var user = getCurrentUser();
    if (!user) return false;
    return user.favorites.indexOf(productId) !== -1;
  }

  function createOrder(orderInput) {
    var user = getCurrentUser();
    var payment = orderInput.payment || { code: "whatsapp_direct", label: "طلب عبر واتساب" };

    var order = {
      id: "AYSE-" + String(Date.now()).slice(-6),
      userId: user ? user.id : "",
      type: orderInput.type || "order",
      customerName: orderInput.customer.name,
      customerPhone: orderInput.customer.phone,
      customerAddress: orderInput.customer.address,
      notes: orderInput.customer.notes || "",
      paymentCode: payment.code,
      paymentLabel: payment.label,
      walletNumber: payment.walletNumber || "",
      transferRef: payment.transferRef || "",
      items: (orderInput.items || []).map(function (it) {
        return {
          id: it.product.id,
          name: it.product.name,
          price: Number(it.product.price) || 0,
          quantity: Number(it.quantity) || 1,
          color: it.color || ""
        };
      }),
      total: Number(orderInput.total) || 0,
      status: "pending_admin",
      adminNote: "",
      createdAt: new Date().toISOString()
    };

    var orders = getOrdersRaw();
    orders.unshift(order);
    saveOrdersRaw(orders);
    syncAuthToCloudBackground();
    global.dispatchEvent(new CustomEvent("ayse:orders-changed", { detail: order }));
    return order;
  }

  function getUserOrders() {
    var user = getCurrentUser();
    if (!user) return [];
    var userPhone = normalizePhone(user.phone);
    return getOrdersRaw().filter(function (o) {
      return o.userId === user.id || (userPhone && normalizePhone(o.customerPhone) === userPhone);
    });
  }

  function getAllOrders() {
    return getOrdersRaw();
  }

  function updateOrderStatus(orderId, newStatus, adminNote) {
    var orders = getOrdersRaw();
    var updated = false;
    orders = orders.map(function (o) {
      if (o.id === orderId) {
        updated = true;
        var patch = { status: newStatus, updatedAt: new Date().toISOString() };
        if (typeof adminNote === "string") {
          patch.adminNote = adminNote.trim();
        }
        return Object.assign({}, o, patch);
      }
      return o;
    });
    if (updated) {
      saveOrdersRaw(orders);
      syncAuthToCloudBackground();
      global.dispatchEvent(new CustomEvent("ayse:orders-changed", { detail: { id: orderId, status: newStatus } }));
    }
    return updated;
  }

  function approveOrder(orderId, adminNote) {
    return updateOrderStatus(orderId, "approved", typeof adminNote === "string" ? adminNote : "تمت الموافقة على طلبك من الإدارة");
  }

  function rejectOrder(orderId, reason) {
    return updateOrderStatus(orderId, "rejected", reason || "نعتذر، لم يتم قبول الطلب حالياً.");
  }

  function deleteOrder(orderId) {
    var orders = getOrdersRaw().filter(function (o) { return o.id !== orderId; });
    saveOrdersRaw(orders);
    syncAuthToCloudBackground();
    global.dispatchEvent(new CustomEvent("ayse:orders-changed", { detail: { id: orderId, deleted: true } }));
  }

  function getAllUsers() {
    return getUsersRaw().map(sanitizeUser);
  }

  function getStatusMeta(statusId) {
    return ORDER_STATUSES.find(function (s) { return s.id === statusId; }) || ORDER_STATUSES[0];
  }

  function mergeCloudData(cloudUsers, cloudOrders) {
    if (Array.isArray(cloudUsers) && cloudUsers.length) {
      var localUsers = getUsersRaw();
      var userMap = {};
      localUsers.forEach(function (u) { if (u && u.id) userMap[u.id] = u; });
      cloudUsers.forEach(function (cu) { if (cu && cu.id) userMap[cu.id] = cu; });
      saveUsersRaw(Object.keys(userMap).map(function (k) { return userMap[k]; }));
    }
    if (Array.isArray(cloudOrders) && cloudOrders.length) {
      var localOrders = getOrdersRaw();
      var orderMap = {};
      localOrders.forEach(function (o) { if (o && o.id) orderMap[o.id] = o; });
      cloudOrders.forEach(function (co) { if (co && co.id) orderMap[co.id] = co; });
      var merged = Object.keys(orderMap).map(function (k) { return orderMap[k]; });
      merged.sort(function (a, b) {
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
      saveOrdersRaw(merged);
    }
    global.dispatchEvent(new CustomEvent("ayse:auth-changed", { detail: { user: getCurrentUser() } }));
    global.dispatchEvent(new CustomEvent("ayse:orders-changed", {}));
  }

  function getCloudExport() {
    return {
      users: getUsersRaw(),
      orders: getOrdersRaw()
    };
  }

  global.AYSE_AUTH = {
    ORDER_STATUSES: ORDER_STATUSES,
    register: register,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    updateProfile: updateProfile,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite,
    createOrder: createOrder,
    getUserOrders: getUserOrders,
    getAllOrders: getAllOrders,
    updateOrderStatus: updateOrderStatus,
    approveOrder: approveOrder,
    rejectOrder: rejectOrder,
    deleteOrder: deleteOrder,
    getAllUsers: getAllUsers,
    getStatusMeta: getStatusMeta,
    mergeCloudData: mergeCloudData,
    getCloudExport: getCloudExport
  };
})(window);
