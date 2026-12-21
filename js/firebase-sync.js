/**
 * ==========================================================================
 * AY SE — Firebase Cloud Firestore Real-Time Sync (onSnapshot + setDoc + getDoc)
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var KEYS_STORAGE = "ayse_firebase_keys_v1";
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAe_fwlSscZaDLCFZTXXetX-80ZJoaJJ2w",
  authDomain: "ay-se-cb2b3.firebaseapp.com",
  projectId: "ay-se-cb2b3",
  storageBucket: "ay-se-cb2b3.firebasestorage.app",
  messagingSenderId: "459609111083",
  appId: "1:459609111083:web:5bc0254ce3ba25bde8486e",
  measurementId: "G-7XWSE1XYQK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
  var DEFAULT_FIREBASE_CONFIG = {
    authDomain: "ay-se-22de9.firebaseapp.com",
    databaseURL: "رابط_قاعدة_البيانات_الذي_نسخته",
    projectId: "ay-se-22de9",
    storageBucket: "ay-se-22de9.appspot.com",
    messagingSenderId: "373917109965",
    appId: "YOUR_APP_ID"
  };

  function getSavedKeys() {
    try {
      var raw = localStorage.getItem(KEYS_STORAGE);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function getActiveFirebaseConfig() {
    var saved = getSavedKeys();
    var merged = Object.assign({}, DEFAULT_FIREBASE_CONFIG);
    if (saved.apiKey) merged.apiKey = saved.apiKey.trim();
    if (saved.appId) merged.appId = saved.appId.trim();
    if (saved.databaseURL) merged.databaseURL = saved.databaseURL.trim();
    if (saved.projectId) merged.projectId = saved.projectId.trim();
    if (saved.authDomain) merged.authDomain = saved.authDomain.trim();
    return merged;
  }

  function isFirestoreConfigured(cfg) {
    var c = cfg || getActiveFirebaseConfig();
    var hasApiKey = Boolean(c.apiKey && c.apiKey !== "YOUR_API_KEY");
    var hasAppId = Boolean(c.appId && c.appId !== "YOUR_APP_ID");
    var hasProject = Boolean(c.projectId);
    return hasApiKey && hasAppId && hasProject;
  }

  var firestoreState = {
    ready: false,
    lastError: "",
    db: null,
    configRef: null,
    setDocFn: null,
    getDocFn: null,
    unsubscribe: null
  };

  function startFirestoreListener() {
    var cfg = getActiveFirebaseConfig();
    if (!isFirestoreConfigured(cfg)) {
      firestoreState.ready = false;
      firestoreState.lastError = "يرجى إدخال apiKey و appId الحقيقيين من Firebase Console.";
      return Promise.resolve({ started: false, reason: firestoreState.lastError });
    }

    if (global.location && global.location.protocol === "file:") {
      firestoreState.ready = false;
      firestoreState.lastError = "مزامنة Firestore تحتاج فتح الموقع عبر http:// أو https:// (لا تعمل على file://).";
      return Promise.resolve({ started: false, reason: firestoreState.lastError });
    }

    var cleanConfig = {
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId
    };
    if (cfg.databaseURL && cfg.databaseURL !== "رابط_قاعدة_البيانات_الذي_نسخته") {
      cleanConfig.databaseURL = cfg.databaseURL;
    }

    return Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ])
      .then(function (mods) {
        var appMod = mods[0];
        var fsMod = mods[1];

        var app = appMod.getApps().length
          ? appMod.getApp()
          : appMod.initializeApp(cleanConfig);
        var db = fsMod.getFirestore(app);
        var configRef = fsMod.doc(db, "settings", "global_config");

        if (typeof firestoreState.unsubscribe === "function") {
          firestoreState.unsubscribe();
        }

        firestoreState.ready = true;
        firestoreState.lastError = "";
        firestoreState.db = db;
        firestoreState.configRef = configRef;
        firestoreState.setDocFn = fsMod.setDoc;
        firestoreState.getDocFn = fsMod.getDoc;

        firestoreState.unsubscribe = fsMod.onSnapshot(
          configRef,
          function (docSnap) {
            firestoreState.lastError = "";
            if (docSnap.exists() && global.AYSE_DATA && global.AYSE_DATA.applyCloudSnapshot) {
              global.AYSE_DATA.applyCloudSnapshot(docSnap.data());
            }
          },
          function (err) {
            firestoreState.lastError = err && err.message ? err.message : "خطأ في صلاحيات Firestore";
            global.dispatchEvent(new CustomEvent("ayse:sync-error", { detail: firestoreState.lastError }));
          }
        );

        return { started: true };
      })
      .catch(function (err) {
        firestoreState.ready = false;
        firestoreState.lastError = err && err.message ? err.message : "تعذر تحميل مكتبة Firebase.";
        return { started: false, reason: firestoreState.lastError };
      });
  }

  function pushDoc(payload) {
    if (!firestoreState.ready || !firestoreState.configRef || !firestoreState.setDocFn) {
      return Promise.reject(new Error(firestoreState.lastError || "Firestore غير مهيأ بعد."));
    }
    return firestoreState.setDocFn(firestoreState.configRef, payload).then(function () {
      firestoreState.lastError = "";
      return { pushed: true, via: "firestore" };
    });
  }

  function pullDocOnce() {
    if (!firestoreState.ready || !firestoreState.configRef || !firestoreState.getDocFn) {
      return Promise.resolve({ synced: false, reason: firestoreState.lastError || "not_ready" });
    }
    return firestoreState.getDocFn(firestoreState.configRef).then(function (docSnap) {
      if (docSnap.exists() && global.AYSE_DATA && global.AYSE_DATA.applyCloudSnapshot) {
        return global.AYSE_DATA.applyCloudSnapshot(docSnap.data());
      }
      return { synced: false, reason: "empty" };
    });
  }

  function saveFirebaseKeys(apiKey, appId, extra) {
    var next = {
      apiKey: String(apiKey || "").trim(),
      appId: String(appId || "").trim()
    };
    if (extra && extra.projectId) next.projectId = String(extra.projectId).trim();
    if (extra && extra.authDomain) next.authDomain = String(extra.authDomain).trim();
    if (extra && extra.databaseURL) next.databaseURL = String(extra.databaseURL).trim();

    localStorage.setItem(KEYS_STORAGE, JSON.stringify(next));
    return startFirestoreListener();
  }

  function generateFirebaseSyncJsSource() {
    var active = getActiveFirebaseConfig();
    var cfgJson = JSON.stringify(active, null, 4);
    return (
      "/**\n" +
      " * AY SE — Exported Firebase Sync Config\n" +
      " */\n" +
      "(function (global) {\n" +
      '  "use strict";\n' +
      '  var KEYS_STORAGE = "ayse_firebase_keys_v1";\n' +
      "  var DEFAULT_FIREBASE_CONFIG = " + cfgJson + ";\n" +
      "  " + getSavedKeys.toString() + "\n" +
      "  " + getActiveFirebaseConfig.toString() + "\n" +
      "  " + isFirestoreConfigured.toString() + "\n" +
      '  var firestoreState = { ready: false, lastError: "", db: null, configRef: null, setDocFn: null, getDocFn: null, unsubscribe: null };\n' +
      "  " + startFirestoreListener.toString() + "\n" +
      "  " + pushDoc.toString() + "\n" +
      "  " + pullDocOnce.toString() + "\n" +
      "  " + saveFirebaseKeys.toString() + "\n" +
      '  document.addEventListener("DOMContentLoaded", function () { startFirestoreListener(); });\n' +
      "  global.AYSE_FIREBASE_SYNC = {\n" +
      "    DEFAULT_FIREBASE_CONFIG: DEFAULT_FIREBASE_CONFIG,\n" +
      "    getActiveFirebaseConfig: getActiveFirebaseConfig,\n" +
      "    isFirestoreConfigured: isFirestoreConfigured,\n" +
      "    isReady: function () { return firestoreState.ready; },\n" +
      "    getLastError: function () { return firestoreState.lastError; },\n" +
      "    startFirestoreListener: startFirestoreListener,\n" +
      "    saveFirebaseKeys: saveFirebaseKeys,\n" +
      "    pullDocOnce: pullDocOnce,\n" +
      "    pushDoc: pushDoc,\n" +
      "    generateFirebaseSyncJsSource: generateFirebaseSyncJsSource\n" +
      "  };\n" +
      "})(window);\n"
    );
  }

  document.addEventListener("DOMContentLoaded", function () {
    startFirestoreListener();
  });

  global.AYSE_FIREBASE_SYNC = {
    DEFAULT_FIREBASE_CONFIG: DEFAULT_FIREBASE_CONFIG,
    getActiveFirebaseConfig: getActiveFirebaseConfig,
    isFirestoreConfigured: isFirestoreConfigured,
    isReady: function () { return firestoreState.ready; },
    getLastError: function () { return firestoreState.lastError; },
    startFirestoreListener: startFirestoreListener,
    saveFirebaseKeys: saveFirebaseKeys,
    pullDocOnce: pullDocOnce,
    pushDoc: pushDoc,
    generateFirebaseSyncJsSource: generateFirebaseSyncJsSource
  };
})(window);
