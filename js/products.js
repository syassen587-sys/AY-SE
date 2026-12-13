/**
 * ==========================================================================
 * AY SE — Crochet Store Configuration, Categories, Products & Theme Engine
 * ==========================================================================
 * كل إعدادات المتجر والألوان والمنتجات قابلة للتعديل بالكامل من لوحة الأدمن بدون أكواد.
 */

(function (global) {
  "use strict";

  var OVERRIDE_STORAGE_KEY = "ayse_crochet_overrides_v2";

  var THEME_PRESETS = {
    "warm-crochet": {
      id: "warm-crochet",
      name: "كروشيه دافئ (كريمي وتيراكوتا)",
      bgPrimary: "#fdf8f3",
      bgSecondary: "#f6ede4",
      bgCard: "#ffffff",
      bgCardHover: "#fffaf5",
      bgElevated: "#efe2d5",
      bgGlass: "rgba(253, 248, 243, 0.92)",
      textPrimary: "#2c1e16",
      textSecondary: "#5d4638",
      textMuted: "#8c7264",
      accent: "#c06c47",
      accentLight: "#d9825b",
      accentDark: "#9c4e2e",
      borderSubtle: "rgba(93, 70, 56, 0.13)",
      borderMedium: "rgba(93, 70, 56, 0.24)",
      isDark: false
    },
    "lavender-bloom": {
      id: "lavender-bloom",
      name: "لافندر ناعم (بنفسجي وكريمي)",
      bgPrimary: "#fbf9fd",
      bgSecondary: "#f2ecf8",
      bgCard: "#ffffff",
      bgCardHover: "#faf6fe",
      bgElevated: "#e8dff3",
      bgGlass: "rgba(251, 249, 253, 0.92)",
      textPrimary: "#261c33",
      textSecondary: "#544568",
      textMuted: "#827298",
      accent: "#7c3aed",
      accentLight: "#935ef5",
      accentDark: "#5b21b6",
      borderSubtle: "rgba(84, 69, 104, 0.13)",
      borderMedium: "rgba(84, 69, 104, 0.24)",
      isDark: false
    },
    "sage-boho": {
      id: "sage-boho",
      name: "أخضر ساجي بوهو (طبيعي)",
      bgPrimary: "#f7faf6",
      bgSecondary: "#ecf2ea",
      bgCard: "#ffffff",
      bgCardHover: "#f9fcf8",
      bgElevated: "#dfe9dc",
      bgGlass: "rgba(247, 250, 246, 0.92)",
      textPrimary: "#1d2b22",
      textSecondary: "#415748",
      textMuted: "#6f8776",
      accent: "#4d7c5d",
      accentLight: "#659876",
      accentDark: "#365c43",
      borderSubtle: "rgba(65, 87, 72, 0.13)",
      borderMedium: "rgba(65, 87, 72, 0.24)",
      isDark: false
    },
    "dark-luxury": {
      id: "dark-luxury",
      name: "فخامة داكنة (أسود وذهبي)",
      bgPrimary: "#0a0a0d",
      bgSecondary: "#121318",
      bgCard: "#171920",
      bgCardHover: "#1e212b",
      bgElevated: "#252834",
      bgGlass: "rgba(12, 13, 18, 0.9)",
      textPrimary: "#f8fafc",
      textSecondary: "#c0c7d6",
      textMuted: "#858ea0",
      accent: "#eab308",
      accentLight: "#facc15",
      accentDark: "#ca8a04",
      borderSubtle: "rgba(255, 255, 255, 0.09)",
      borderMedium: "rgba(255, 255, 255, 0.18)",
      isDark: true
    }
  };

  var DEFAULT_SITE_CONFIG = {
    brandName: "AY SE",
    ownerName: "كروشيه هاند ميد",
    ownerNameEn: "Handmade Crochet Studio",
    announcementEnabled: true,
    announcementText: "شغل يدوي 100% بخيوط فاخرة • الدفع فودافون كاش أو اتصالات كاش أو طلب مباشر عبر واتساب",
    heroBadge: "صُنع يدوياً بحب غرزة بغرزة • AY SE",
    heroTitle: "دفء الكروشيه اليدوي بلمسة عصرية",
    heroBrandLine: "متجر AY SE للمشغولات اليدوية والهدايا",
    heroDescription:
      "اكتشفي تشكيلة AY SE من شنط الكروشيه، دمى الأميجرومي، الملابس الشتوية، وديكورات المنزل المصنوعة يدوياً من أجود الخيوط القطنية والصوفية، مع إمكانية تنفيذ طلبك الخاص بالألوان التي تحبينها.",
    heroCtaText: "تسوقي الكروشيه الآن",
    currencyLabel: "ج.م",
    currencyCode: "EGP",

    themePreset: "warm-crochet",
    customAccent: "",
    customBg: "",

    whatsappNumber: "",
    vodafoneCashNumber: "",
    etisalatCashNumber: "",
    whatsappDirectEnabled: true,
    codEnabled: true,
    paymentInstructions: "عند الدفع بفودافون كاش أو اتصالات كاش، يرجى تحويل المبلغ وكتابة رقم المحفظة المحوّل منها أو رقم العملية لتأكيد الطلب فوراً.",

    pillar1Title: "خيوط مستوردة 100%",
    pillar1Desc: "نستخدم أجود خيوط القطن المصري والتركي والمكرمية لضمان نعومة وثبات الألوان مع الغسيل والاستخدام اليومي.",
    pillar2Title: "تنفيذ خاص حسب طلبك",
    pillar2Desc: "اختاري اللون والمقاس المناسبين لك في صفحة الحجز والطلبات الخاصة وسنقوم بتنفيذ القطعة خصيصاً لك.",
    pillar3Title: "دفع مرن وتأكيد واتساب",
    pillar3Desc: "ادفعي بسهولة عبر فودافون كاش أو اتصالات كاش أو اطلبي مباشرة عبر واتساب مع متابعة حالة طلبك من حسابك.",

    whatsappChannelUrl: "https://whatsapp.com/channel/0029Vb8HRwL8aKvRzignTx0c",
    youtubeUrl: "",
    instagramUrl: "",
    facebookUrl: "",
    tiktokUrl: "",
    cloudSyncUrl: "",
    wsSyncUrl: "",

    logoPath: "images/crochet/logo.svg",
    profileImagePath: "images/crochet/hero-crochet.svg"
  };

  var DEFAULT_CATEGORIES = [
    {
      id: "bags",
      name: "شنط كروشيه",
      description: "شنط يدوية عصرية من خيوط المكرمية والسلسلة والقطن تناسب الخروجات اليومية والسهرات.",
      image: "images/crochet/bag-tote.svg"
    },
    {
      id: "amigurumi",
      name: "أميجرومي وهدايا",
      description: "دمى قطنية آمنة للأطفال وهدايا ورد كروشيه لا تذبل أبداً مصنوعة بكل تفاصيل الحب.",
      image: "images/crochet/amigurumi-bunny.svg"
    },
    {
      id: "wearables",
      name: "ملابس وشالات",
      description: "كارديجانات مربعات الجدة وشالات شتوية دافئة بخامات ناعمة وألوان مبهجة.",
      image: "images/crochet/wear-cardigan.svg"
    },
    {
      id: "decor",
      name: "ديكور المنزل",
      description: "سلال تنظيم من خيط الكليم ومفارش وكوسترات أنيقة تضيف دفئاً خاصاً لمنزلك.",
      image: "images/crochet/decor-coasters.svg"
    }
  ];

  var DEFAULT_PRODUCTS = [
    {
      id: "ayse-tote-daisy-01",
      name: "شنطة توت باج مربعات الديزي",
      category: "bags",
      price: 480,
      oldPrice: 560,
      colors: ["كريمي × تيراكوتا", "أوف وايت × ساجي", "بيج × كافيه"],
      prepTime: "تجهيز 3 أيام",
      description: "شنطة كروشيه عملية واسعة بخيط قطن مجدول متين مع بطانة داخلية وجيب للهاتف والمفاتيح.",
      image: "images/crochet/bag-tote.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-cross-macrame-02",
      name: "شنطة كروس بوهو بخيط المكرمية",
      category: "bags",
      price: 390,
      oldPrice: 0,
      colors: ["بيج رملي", "كافيه", "أسود"],
      prepTime: "جاهز للشحن",
      description: "شنطة كروس أنيقة بغطاء محبوك وزرار خشبي طبيعي وشراشيب جانبية تضيف لمسة بوهيمية راقية.",
      image: "images/crochet/bag-crossbody.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-clutch-pearl-03",
      name: "شنطة سهرة كروشيه بسلسلة ذهبية",
      category: "bags",
      price: 450,
      oldPrice: 520,
      colors: ["برجاندي", "أسود ملكي", "شامبين"],
      prepTime: "تجهيز يومين",
      description: "شنطة يد للسهرة محبوكة بخيط السلسلة اللامع مع قفل لؤلؤي وسلسلة كتف ذهبية فاخرة.",
      image: "images/crochet/bag-pearl.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-bunny-04",
      name: "أرنوب أميجرومي قطن ناعم",
      category: "amigurumi",
      price: 320,
      oldPrice: 0,
      colors: ["أبيض × سكارف زيتوني", "بيج × وردي"],
      prepTime: "جاهز للشحن",
      description: "أرنوب كروشيه مصنوع بخيط قطن مضاد للحساسية وآمن تماماً للأطفال مع عيون مثبتة بإحكام.",
      image: "images/crochet/amigurumi-bunny.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-bear-05",
      name: "دبدوب AY SE الكلاسيكي هاند ميد",
      category: "amigurumi",
      price: 350,
      oldPrice: 400,
      colors: ["كراميل", "شوكولاتة", "بيج فاتح"],
      prepTime: "تجهيز 3 أيام",
      description: "دبدوب أميجرومي بحجم مثالي للاحتضان مع فيونكة كروشيه، هدية مميزة للمواليد وأعياد الميلاد.",
      image: "images/crochet/amigurumi-bear.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-flowers-06",
      name: "بوكيه ورد كروشيه (دوار الشمس والروز)",
      category: "amigurumi",
      price: 290,
      oldPrice: 0,
      colors: ["تشكيلة ألوان", "روز ووردي", "دوار الشمس"],
      prepTime: "جاهز للشحن",
      description: "باقة ورد كروشيه يدوية الصنع تدوم للأبد مغلفة بورق كرافت أنيق وشريط ستان.",
      image: "images/crochet/amigurumi-flowers.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-cardigan-07",
      name: "كارديجان مربعات الجدة الباستيل",
      category: "wearables",
      price: 890,
      oldPrice: 1050,
      colors: ["كريمي × تيراكوتا × ساجي", "ألوان لافندر", "ألوان ترابية"],
      prepTime: "تجهيز 5-7 أيام",
      description: "كارديجان كروشيه أوفر سايز دافئ وناعم بأزرار خشبية، متاح تنفيذه بالمقاس والألوان المفضلة.",
      image: "images/crochet/wear-cardigan.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-shawl-08",
      name: "شال مثلث شتوي بشراشيب",
      category: "wearables",
      price: 460,
      oldPrice: 0,
      colors: ["تيراكوتا", "كشمير", "رمادي دافئ"],
      prepTime: "تجهيز 4 أيام",
      description: "شال كروشيه خفيف ودافئ بخيوط صوف تركي ناعمة غير مسببة للحكة مع أطراف بشراشيب أنيقة.",
      image: "images/crochet/wear-shawl.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-coasters-09",
      name: "طقم سلة كليم + 4 كوستر كروشيه",
      category: "decor",
      price: 270,
      oldPrice: 320,
      colors: ["بيج × تيراكوتا", "رمادي × أوف وايت"],
      prepTime: "جاهز للشحن",
      description: "سلة تنظيم متينة بخيط الكليم مع طقم كوسترات للأكواب بتصميم دائري متناغم لديكور غرفتك أو مكتبك.",
      image: "images/crochet/decor-coasters.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-runner-10",
      name: "مفرش سفرة كروشيه كلاسيكي",
      category: "decor",
      price: 540,
      oldPrice: 0,
      colors: ["أوف وايت", "كريمي ذهبي"],
      prepTime: "تجهيز 4 أيام",
      description: "مفرش طاولة بغرز كروشيه دقيقة ومفرغة يضفي لمسة تراثية أنيقة على السفرة أو الطاولة الجانبية.",
      image: "images/crochet/decor-runner.svg",
      featured: false,
      inStock: true
    }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadOverrides() {
    try {
      var raw = localStorage.getItem(OVERRIDE_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  var activeOverrides = loadOverrides();

  var SITE_CONFIG = Object.assign(
    {},
    DEFAULT_SITE_CONFIG,
    activeOverrides && activeOverrides.siteConfig ? activeOverrides.siteConfig : {}
  );

  var CATEGORIES =
    activeOverrides && Array.isArray(activeOverrides.categories)
      ? deepClone(activeOverrides.categories)
      : deepClone(DEFAULT_CATEGORIES);

  var PRODUCTS =
    activeOverrides && Array.isArray(activeOverrides.products)
      ? deepClone(activeOverrides.products)
      : deepClone(DEFAULT_PRODUCTS);

  function syncRuntimeReferences(nextConfig, nextCategories, nextProducts) {
    Object.keys(SITE_CONFIG).forEach(function (k) { delete SITE_CONFIG[k]; });
    Object.assign(SITE_CONFIG, nextConfig);

    CATEGORIES.length = 0;
    nextCategories.forEach(function (cat) { CATEGORIES.push(cat); });

    PRODUCTS.length = 0;
    nextProducts.forEach(function (prod) { PRODUCTS.push(prod); });
  }

  function hexToRgba(hex, alpha) {
    var clean = String(hex || "").replace("#", "").trim();
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "";
    var r = parseInt(clean.slice(0, 2), 16);
    var g = parseInt(clean.slice(2, 4), 16);
    var b = parseInt(clean.slice(4, 6), 16);
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function applyThemeVariables(cfgOverride) {
    var cfg = cfgOverride || SITE_CONFIG;
    var preset = THEME_PRESETS[cfg.themePreset] || THEME_PRESETS["warm-crochet"];
    var root = document.documentElement;
    if (!root) return;

    var accent = (cfg.customAccent || "").trim() || preset.accent;
    var bgPrimary = (cfg.customBg || "").trim() || preset.bgPrimary;

    root.setAttribute("data-theme", preset.id);
    root.setAttribute("data-theme-mode", preset.isDark ? "dark" : "light");

    root.style.setProperty("--bg-primary", bgPrimary);
    root.style.setProperty("--bg-secondary", preset.bgSecondary);
    root.style.setProperty("--bg-card", preset.bgCard);
    root.style.setProperty("--bg-card-hover", preset.bgCardHover);
    root.style.setProperty("--bg-elevated", preset.bgElevated);
    root.style.setProperty("--bg-glass", preset.bgGlass);
    root.style.setProperty("--text-primary", preset.textPrimary);
    root.style.setProperty("--text-secondary", preset.textSecondary);
    root.style.setProperty("--text-muted", preset.textMuted);
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-light", (cfg.customAccent || "").trim() ? accent : preset.accentLight);
    root.style.setProperty("--accent-dark", (cfg.customAccent || "").trim() ? accent : preset.accentDark);
    root.style.setProperty("--border-subtle", preset.borderSubtle);
    root.style.setProperty("--border-medium", preset.borderMedium);

    var glow = hexToRgba(accent, 0.22);
    var soft = hexToRgba(accent, 0.11);
    var borderAcc = hexToRgba(accent, 0.42);
    if (glow) root.style.setProperty("--accent-glow", glow);
    if (soft) root.style.setProperty("--accent-soft", soft);
    if (borderAcc) root.style.setProperty("--border-accent", borderAcc);
  }

  applyThemeVariables(SITE_CONFIG);

  function normalizeCloudUrl(rawUrl) {
    var url = String(rawUrl || "").trim();
    if (!url || url === "رابط_قاعدة_البيانات_الذي_نسخته") return "";
    url = url.replace(/\/+$/, "");
    if (!/\.json(\?.*)?$/i.test(url)) {
      if (url.indexOf("firebaseio.com") !== -1 || url.indexOf("firebasedatabase.app") !== -1) {
        url += "/ayse_store.json";
      }
    }
    return url;
  }

  function getSavedAdminAuth() {
    try {
      var raw = localStorage.getItem("ayse_single_admin_v4");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function applyCloudSnapshot(data) {
    if (!data || typeof data !== "object") {
      return { synced: false, reason: "empty" };
    }

    var nextConfig = data.siteConfig
      ? Object.assign({}, DEFAULT_SITE_CONFIG, data.siteConfig)
      : deepClone(SITE_CONFIG);
    if (!nextConfig.cloudSyncUrl && SITE_CONFIG.cloudSyncUrl) {
      nextConfig.cloudSyncUrl = SITE_CONFIG.cloudSyncUrl;
    }
    var nextCats = Array.isArray(data.categories) ? data.categories : deepClone(CATEGORIES);
    var nextProds = Array.isArray(data.products) ? data.products : deepClone(PRODUCTS);

    var payload = {
      siteConfig: nextConfig,
      categories: nextCats,
      products: nextProds,
      updatedAt: data.updatedAt || new Date().toISOString()
    };

    try {
      localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(payload));
      if (data.adminAuth && data.adminAuth.phone && data.adminAuth.passwordHash) {
        localStorage.setItem("ayse_single_admin_v4", JSON.stringify(data.adminAuth));
      }
      if (global.AYSE_AUTH && global.AYSE_AUTH.mergeCloudData) {
        global.AYSE_AUTH.mergeCloudData(data.users, data.orders);
      }
    } catch (e) {
      // ignore storage quota errors
    }

    syncRuntimeReferences(payload.siteConfig, payload.categories, payload.products);
    applyThemeVariables(payload.siteConfig);
    global.dispatchEvent(new CustomEvent("ayse:data-synced", { detail: payload }));
    return { synced: true };
  }

  var wsSocket = null;
  var wsConnected = false;
  var wsReconnectTimer = null;
  var wsRetries = 0;

  function resolveWebSocketUrl() {
    var manual = String(SITE_CONFIG.wsSyncUrl || "").trim();
    if (manual) {
      manual = manual.replace(/^http:\/\//i, "ws://").replace(/^https:\/\//i, "wss://");
      if (!/^wss?:\/\//i.test(manual)) manual = "ws://" + manual;
      return manual;
    }
    if (global.location && (global.location.protocol === "http:" || global.location.protocol === "https:")) {
      var h = global.location.hostname;
      if (
        h === "localhost" ||
        h === "127.0.0.1" ||
        /^(192\.168\.|10\.|172\.)/.test(h) ||
        global.location.port === "8080"
      ) {
        return (global.location.protocol === "https:" ? "wss://" : "ws://") + global.location.host;
      }
    }
    return "";
  }

  function connectWebSocketSync() {
    if (typeof global.WebSocket !== "function") return;
    var url = resolveWebSocketUrl();
    if (!url) return;

    try {
      if (wsSocket && (wsSocket.readyState === 0 || wsSocket.readyState === 1)) {
        return;
      }
      var sock = new global.WebSocket(url);
      wsSocket = sock;

      sock.onopen = function () {
        wsConnected = true;
        wsRetries = 0;
        global.dispatchEvent(new CustomEvent("ayse:ws-status", { detail: { connected: true, url: url } }));
      };

      sock.onmessage = function (ev) {
        try {
          var raw = typeof ev.data === "string" ? ev.data : "";
          if (!raw) return;
          var parsed = JSON.parse(raw);
          var payload = parsed && parsed.data ? parsed.data : parsed;
          if (payload && typeof payload === "object") {
            applyCloudSnapshot(payload);
          }
        } catch (e) {
          // ignore malformed ws message
        }
      };

      sock.onclose = function () {
        var wasConnected = wsConnected;
        wsConnected = false;
        wsSocket = null;
        global.dispatchEvent(new CustomEvent("ayse:ws-status", { detail: { connected: false, url: url } }));
        if (wasConnected || wsRetries < 3) {
          wsRetries += 1;
          clearTimeout(wsReconnectTimer);
          wsReconnectTimer = setTimeout(connectWebSocketSync, Math.min(10000, 2000 * wsRetries));
        }
      };

      sock.onerror = function () {
        wsConnected = false;
      };
    } catch (e) {
      wsConnected = false;
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", connectWebSocketSync);
  }

  function isAnyCloudConfigured() {
    var hasRtdb = Boolean(normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl));
    var hasFs = Boolean(global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.isFirestoreConfigured());
    var hasWs = wsConnected || Boolean(String(SITE_CONFIG.wsSyncUrl || "").trim());
    return hasRtdb || hasFs || hasWs;
  }

  function pushToCloud() {
    var authData = global.AYSE_AUTH && global.AYSE_AUTH.getCloudExport
      ? global.AYSE_AUTH.getCloudExport()
      : { users: [], orders: [] };

    var body = {
      siteConfig: SITE_CONFIG,
      categories: CATEGORIES,
      products: PRODUCTS,
      adminAuth: getSavedAdminAuth(),
      users: authData.users,
      orders: authData.orders,
      updatedAt: new Date().toISOString()
    };

    var tasks = [];
    var targetUrl = normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl);

    if (targetUrl) {
      tasks.push(
        fetch(targetUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return { pushed: true, via: "rtdb" };
        })
      );
    }

    if (global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.isReady()) {
      tasks.push(global.AYSE_FIREBASE_SYNC.pushDoc(body));
    }

    if (wsSocket && wsSocket.readyState === 1) {
      try {
        wsSocket.send(JSON.stringify({ type: "update", data: body }));
        tasks.push(Promise.resolve({ pushed: true, via: "websocket" }));
      } catch (e) {
        // ignore ws send error
      }
    } else if (resolveWebSocketUrl()) {
      var httpApiUrl = resolveWebSocketUrl().replace(/^ws(s?):\/\//i, "http$1://").replace(/\/+$/, "") + "/api/store";
      tasks.push(
        fetch(httpApiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return { pushed: true, via: "http_sync" };
        })
      );
    }

    if (!tasks.length) {
      return Promise.resolve({ pushed: false, reason: "no_cloud" });
    }

    return Promise.all(tasks).then(function () {
      return { pushed: true };
    });
  }

  function syncFromCloud() {
    var targetUrl = normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl);
    if (!targetUrl) {
      return Promise.resolve({ synced: false, reason: "no_url" });
    }

    var bustUrl = targetUrl + (targetUrl.indexOf("?") === -1 ? "?t=" : "&t=") + Date.now();
    return fetch(bustUrl, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        return applyCloudSnapshot(data);
      })
      .catch(function (err) {
        return { synced: false, reason: err ? err.message : "network_error" };
      });
  }

  function saveOverrides(nextConfig, nextCategories, nextProducts) {
    var payload = {
      siteConfig: Object.assign({}, DEFAULT_SITE_CONFIG, nextConfig || SITE_CONFIG),
      categories: deepClone(nextCategories || CATEGORIES),
      products: deepClone(nextProducts || PRODUCTS),
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(payload));
    syncRuntimeReferences(payload.siteConfig, payload.categories, payload.products);
    applyThemeVariables(payload.siteConfig);
    return payload;
  }

  function resetOverrides() {
    localStorage.removeItem(OVERRIDE_STORAGE_KEY);
    syncRuntimeReferences(
      deepClone(DEFAULT_SITE_CONFIG),
      deepClone(DEFAULT_CATEGORIES),
      deepClone(DEFAULT_PRODUCTS)
    );
    applyThemeVariables(SITE_CONFIG);
  }

  function hasActiveOverrides() {
    return Boolean(loadOverrides());
  }

  function getDefaults() {
    return {
      siteConfig: deepClone(DEFAULT_SITE_CONFIG),
      categories: deepClone(DEFAULT_CATEGORIES),
      products: deepClone(DEFAULT_PRODUCTS)
    };
  }

  function getProductById(productId) {
    return PRODUCTS.find(function (item) {
      return item.id === productId;
    }) || null;
  }

  function getCategoryById(categoryId) {
    return CATEGORIES.find(function (cat) {
      return cat.id === categoryId;
    }) || null;
  }

  function getFeaturedProducts() {
    return PRODUCTS.filter(function (item) {
      return item.featured;
    });
  }

  function getProductsByCategory(categoryId) {
    if (!categoryId || categoryId === "all") {
      return PRODUCTS.slice();
    }
    return PRODUCTS.filter(function (item) {
      return item.category === categoryId;
    });
  }

  function formatPrice(amount) {
    var numeric = Number(amount) || 0;
    return numeric.toLocaleString("en-US") + " " + SITE_CONFIG.currencyLabel;
  }

  function generateProductsJsSource() {
    var cfgJson = JSON.stringify(SITE_CONFIG, null, 4);
    var catJson = JSON.stringify(CATEGORIES, null, 4);
    var prodJson = JSON.stringify(PRODUCTS, null, 4);

    return (
      "/**\n" +
      " * AY SE Crochet — Exported Configuration, Categories & Products Data\n" +
      " * تم التصدير من لوحة تحكم الموقع في: " + new Date().toLocaleString("ar-EG") + "\n" +
      " */\n\n" +
      "(function (global) {\n" +
      '  "use strict";\n\n' +
      '  var OVERRIDE_STORAGE_KEY = "ayse_crochet_overrides_v2";\n\n' +
      "  var THEME_PRESETS = " + JSON.stringify(THEME_PRESETS, null, 4) + ";\n\n" +
      "  var DEFAULT_SITE_CONFIG = " + cfgJson + ";\n\n" +
      "  var DEFAULT_CATEGORIES = " + catJson + ";\n\n" +
      "  var DEFAULT_PRODUCTS = " + prodJson + ";\n\n" +
      "  " + deepClone.toString() + "\n" +
      "  " + loadOverrides.toString() + "\n" +
      "  var activeOverrides = loadOverrides();\n" +
      "  var SITE_CONFIG = Object.assign({}, DEFAULT_SITE_CONFIG, activeOverrides && activeOverrides.siteConfig ? activeOverrides.siteConfig : {});\n" +
      "  var CATEGORIES = activeOverrides && Array.isArray(activeOverrides.categories) ? deepClone(activeOverrides.categories) : deepClone(DEFAULT_CATEGORIES);\n" +
      "  var PRODUCTS = activeOverrides && Array.isArray(activeOverrides.products) ? deepClone(activeOverrides.products) : deepClone(DEFAULT_PRODUCTS);\n" +
      "  " + syncRuntimeReferences.toString() + "\n" +
      "  " + hexToRgba.toString() + "\n" +
      "  " + applyThemeVariables.toString() + "\n" +
      "  applyThemeVariables(SITE_CONFIG);\n" +
      "  " + normalizeCloudUrl.toString() + "\n" +
      "  " + getSavedAdminAuth.toString() + "\n" +
      "  " + applyCloudSnapshot.toString() + "\n" +
      "  " + isAnyCloudConfigured.toString() + "\n" +
      "  " + pushToCloud.toString() + "\n" +
      "  " + syncFromCloud.toString() + "\n" +
      "  " + saveOverrides.toString() + "\n" +
      "  " + resetOverrides.toString() + "\n" +
      "  " + hasActiveOverrides.toString() + "\n" +
      "  " + getDefaults.toString() + "\n" +
      "  " + getProductById.toString() + "\n" +
      "  " + getCategoryById.toString() + "\n" +
      "  " + getFeaturedProducts.toString() + "\n" +
      "  " + getProductsByCategory.toString() + "\n" +
      "  " + formatPrice.toString() + "\n\n" +
      "  global.AYSE_DATA = {\n" +
      "    THEME_PRESETS: THEME_PRESETS,\n" +
      "    SITE_CONFIG: SITE_CONFIG, CATEGORIES: CATEGORIES, PRODUCTS: PRODUCTS,\n" +
      "    applyThemeVariables: applyThemeVariables,\n" +
      "    saveOverrides: saveOverrides, resetOverrides: resetOverrides, hasActiveOverrides: hasActiveOverrides,\n" +
      "    getDefaults: getDefaults, getProductById: getProductById, getCategoryById: getCategoryById,\n" +
      "    getFeaturedProducts: getFeaturedProducts, getProductsByCategory: getProductsByCategory,\n" +
      "    formatPrice: formatPrice, normalizeCloudUrl: normalizeCloudUrl, applyCloudSnapshot: applyCloudSnapshot,\n" +
      "    isAnyCloudConfigured: isAnyCloudConfigured, pushToCloud: pushToCloud,\n" +
      "    syncFromCloud: syncFromCloud, generateProductsJsSource: generateProductsJsSource\n" +
      "  };\n" +
      "})(window);\n"
    );
  }

  global.AYSE_DATA = {
    THEME_PRESETS: THEME_PRESETS,
    SITE_CONFIG: SITE_CONFIG,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    applyThemeVariables: applyThemeVariables,
    saveOverrides: saveOverrides,
    resetOverrides: resetOverrides,
    hasActiveOverrides: hasActiveOverrides,
    getDefaults: getDefaults,
    getProductById: getProductById,
    getCategoryById: getCategoryById,
    getFeaturedProducts: getFeaturedProducts,
    getProductsByCategory: getProductsByCategory,
    formatPrice: formatPrice,
    normalizeCloudUrl: normalizeCloudUrl,
    applyCloudSnapshot: applyCloudSnapshot,
    isAnyCloudConfigured: isAnyCloudConfigured,
    pushToCloud: pushToCloud,
    syncFromCloud: syncFromCloud,
    connectWebSocketSync: connectWebSocketSync,
    isWebSocketConnected: function () { return wsConnected; },
    generateProductsJsSource: generateProductsJsSource
  };
})(window);
