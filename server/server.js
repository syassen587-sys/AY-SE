/**
 * ==========================================================================
 * AY SE Crochet Store — HTTP + Real-Time WebSocket Sync Server
 * ==========================================================================
 * التشغيل:
 *   cd server
 *   npm install ws
 *   node server.js
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

let WebSocket;
try {
  WebSocket = require("ws");
} catch (err) {
  console.error("مكتبة ws غير مثبتة بعد. نفّذ الأمر التالي داخل مجلد server:");
  console.error("  npm install ws");
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 8080;
const PUBLIC_DIR = path.resolve(__dirname, "..");
const DATA_FILE = path.join(__dirname, "store-data.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function loadSavedStore() {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (e) {
    return null;
  }
}

function saveStoreToDisk(snapshot) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(snapshot, null, 2), "utf8");
  } catch (e) {
    console.error("تعذر حفظ ملف المزامنة:", e.message);
  }
}

function mergeById(existingList, incomingList) {
  const map = new Map();
  if (Array.isArray(existingList)) {
    existingList.forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
  }
  if (Array.isArray(incomingList)) {
    incomingList.forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
  }
  return Array.from(map.values());
}

function mergeStoreState(current, incoming) {
  const base = current && typeof current === "object" ? current : {};
  const next = incoming && typeof incoming === "object" ? incoming : {};

  const mergedOrders = mergeById(base.orders, next.orders).sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
  );

  return {
    siteConfig: next.siteConfig || base.siteConfig || null,
    categories: Array.isArray(next.categories) ? next.categories : base.categories || null,
    products: Array.isArray(next.products) ? next.products : base.products || null,
    adminAuth: next.adminAuth || base.adminAuth || null,
    users: mergeById(base.users, next.users),
    orders: mergedOrders,
    updatedAt: next.updatedAt || new Date().toISOString()
  };
}

let storeState = loadSavedStore();

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqPath = (req.url || "/").split("?")[0];

  if (reqPath === "/api/store" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(storeState || {}));
    return;
  }

  if (reqPath === "/api/store" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) {
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const incoming = JSON.parse(body || "{}");
        storeState = mergeStoreState(storeState, incoming);
        saveStoreToDisk(storeState);
        broadcastSnapshot(null);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, updatedAt: storeState.updatedAt }));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Invalid JSON" }));
      }
    });
    return;
  }

  // Static file serving for AY-SE-Website
  let safeRel = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
  safeRel = path.normalize(safeRel).replace(/^(\.\.(\/|\\|$))+/, "");
  if (safeRel.startsWith("server" + path.sep) || safeRel === "server") {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  const filePath = path.join(PUBLIC_DIR, safeRel);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

const wss = new WebSocket.Server({ server });

function broadcastSnapshot(excludeWs) {
  if (!storeState) return;
  const payloadText = JSON.stringify({
    type: "snapshot",
    data: storeState
  });
  wss.clients.forEach((client) => {
    if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
      client.send(payloadText);
    }
  });
}

wss.on("connection", (ws) => {
  console.log("جهاز جديد اتصل بسيرفر المزامنة.");

  if (storeState) {
    ws.send(JSON.stringify({ type: "snapshot", data: storeState }));
  }

  ws.on("message", (rawMessage) => {
    const text = Buffer.isBuffer(rawMessage) ? rawMessage.toString("utf8") : String(rawMessage);
    try {
      const msg = JSON.parse(text);
      const payload = msg && msg.data ? msg.data : msg;
      if (!payload || typeof payload !== "object") return;

      storeState = mergeStoreState(storeState, payload);
      saveStoreToDisk(storeState);
      broadcastSnapshot(ws);
    } catch (e) {
      console.warn("رسالة غير صالحة تم تجاهلها:", e.message);
    }
  });

  ws.on("close", () => {
    console.log("انقطع اتصال أحد الأجهزة.");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`متجر AY SE وسيرفر المزامنة يعملان الآن على: http://localhost:${PORT}`);
});
