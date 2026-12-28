import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const port = Number(process.env.PORT || 4000);
const supabaseUrl = process.env.SUPABASE_URL;
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:3000,capacitor://localhost,http://localhost")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const supabase = supabaseUrl && supabasePublishableKey
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;

function writeLog(level, fields) {
  const record = {
    timestamp: new Date().toISOString(),
    level,
    service: "thalinest-api",
    ...fields,
  };
  process.stdout.write(JSON.stringify(record) + "\n");
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
  });
  response.end(JSON.stringify(body));
}

function applyCors(request, response) {
  const origin = request.headers.origin;
  if (!origin) return true;
  if (!allowedOrigins.has(origin)) return false;
  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Vary", "Origin");
  response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Request-Id");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Max-Age", "600");
  return true;
}

async function handleMe(request, response, requestId) {
  if (!supabase) {
    sendJson(response, 503, { error: "Backend authentication is not configured.", requestId });
    return;
  }

  const authorization = request.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) {
    sendJson(response, 401, { error: "A Supabase access token is required.", requestId });
    return;
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    writeLog("warn", { requestId, route: "/api/v1/me", outcome: "invalid_token" });
    sendJson(response, 401, { error: "The access token is invalid or expired.", requestId });
    return;
  }

  sendJson(response, 200, {
    id: data.user.id,
    email: data.user.email ?? null,
    phone: data.user.phone ?? null,
    requestId,
  });
}

const server = createServer(async (request, response) => {
  const startedAt = performance.now();
  const requestId = randomUUID();
  const method = request.method || "GET";
  const url = new URL(request.url || "/", "http://localhost");

  if (!applyCors(request, response)) {
    sendJson(response, 403, { error: "Origin is not allowed.", requestId });
    writeLog("warn", { requestId, method, route: url.pathname, status: 403, durationMs: Math.round(performance.now() - startedAt) });
    return;
  }

  if (method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  try {
    if (method === "GET" && url.pathname === "/health") {
      sendJson(response, 200, {
        status: "ok",
        service: "thalinest-api",
        authBackendConfigured: Boolean(supabase),
        requestId,
      });
    } else if (method === "GET" && url.pathname === "/api/v1/me") {
      await handleMe(request, response, requestId);
    } else {
      sendJson(response, 404, { error: "Route not found.", requestId });
    }

    writeLog("info", {
      requestId,
      method,
      route: url.pathname,
      status: response.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
    });
  } catch (error) {
    writeLog("error", {
      requestId,
      method,
      route: url.pathname,
      status: 500,
      durationMs: Math.round(performance.now() - startedAt),
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : "Unknown server error",
    });
    if (!response.headersSent) {
      sendJson(response, 500, { error: "An unexpected server error occurred.", requestId });
    } else {
      response.end();
    }
  }
});

server.requestTimeout = 15000;
server.headersTimeout = 10000;
server.keepAliveTimeout = 5000;

server.listen(port, "0.0.0.0", () => {
  writeLog("info", {
    event: "server_started",
    port,
    authBackendConfigured: Boolean(supabase),
  });
});

function shutdown(signal) {
  writeLog("info", { event: "server_shutdown", signal });
  server.close((error) => {
    if (error) {
      writeLog("error", { event: "server_shutdown_failed", errorMessage: error.message });
      process.exitCode = 1;
    }
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
