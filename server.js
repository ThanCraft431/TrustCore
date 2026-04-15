const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const DEFAULT_STATE = {
  profiles: [],
  currentProfileId: "",
};

ensureStateFile();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/state") {
    if (req.method === "GET") {
      return handleGetState(res);
    }

    if (req.method === "PUT") {
      return handlePutState(req, res);
    }

    return sendJson(res, 405, { error: "Method not allowed" });
  }

  return serveStatic(url.pathname, res);
});

server.listen(PORT, () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

function ensureStateFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(STATE_FILE)) {
    fs.writeFileSync(STATE_FILE, JSON.stringify(DEFAULT_STATE, null, 2));
  }
}

function readState() {
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed.profiles)) {
      return {
        profiles: parsed.profiles,
        currentProfileId: typeof parsed.currentProfileId === "string" ? parsed.currentProfileId : "",
      };
    }

    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      settings: parsed.settings || {},
    };
  } catch (error) {
    return DEFAULT_STATE;
  }
}

function writeState(nextState) {
  const safeState = Array.isArray(nextState.profiles)
    ? {
        profiles: nextState.profiles,
        currentProfileId: typeof nextState.currentProfileId === "string" ? nextState.currentProfileId : "",
      }
    : {
        accounts: Array.isArray(nextState.accounts) ? nextState.accounts : [],
        settings: nextState.settings || {},
      };

  fs.writeFileSync(STATE_FILE, JSON.stringify(safeState, null, 2));
}

function handleGetState(res) {
  sendJson(res, 200, readState());
}

async function handlePutState(req, res) {
  try {
    const body = await readRequestBody(req);
    const parsed = JSON.parse(body || "{}");
    writeState(parsed);
    sendJson(res, 200, { ok: true });
  } catch (error) {
    sendJson(res, 400, { error: "Invalid JSON payload" });
  }
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });

    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

function serveStatic(pathname, res) {
  const normalizedPath = pathname === "/" ? "/index.html" : pathname;
  const safePath = path.normalize(normalizedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(__dirname, safePath);

  if (!filePath.startsWith(__dirname)) {
    return sendText(res, 403, "Forbidden");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendText(res, 404, "Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    res.end(content);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload));
}

function sendText(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  res.end(payload);
}
