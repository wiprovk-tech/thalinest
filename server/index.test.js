import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";
import assert from "node:assert/strict";

test("Node API exposes health and does not require server secrets for liveness", async (t) => {
  const port = 40000 + (process.pid % 20000);
  const baseUrl = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, ["server/index.js"], {
    env: {
      ...process.env,
      PORT: String(port),
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      CORS_ALLOWED_ORIGINS: "http://localhost:5173",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let output = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  t.after(() => {
    if (child.exitCode === null) child.kill("SIGTERM");
  });

  let healthResponse;
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      assert.fail("Node API exited before listening. Output: " + output);
    }
    try {
      healthResponse = await fetch(baseUrl + "/health");
      break;
    } catch {
      await delay(100);
    }
  }

  assert.ok(healthResponse, "Node API did not start within eight seconds.");
  assert.equal(healthResponse.status, 200);
  const health = await healthResponse.json();
  assert.equal(health.status, "ok");
  assert.equal(health.service, "thalinest-api");
  assert.equal(health.authBackendConfigured, false);
  assert.equal(typeof health.requestId, "string");

  const protectedResponse = await fetch(baseUrl + "/api/v1/me");
  assert.equal(protectedResponse.status, 503);
  const protectedBody = await protectedResponse.json();
  assert.equal(protectedBody.error, "Backend authentication is not configured.");

  const corsResponse = await fetch(baseUrl + "/health", {
    headers: { Origin: "https://not-allowed.example" },
  });
  assert.equal(corsResponse.status, 403);

  const notFound = await fetch(baseUrl + "/unknown");
  assert.equal(notFound.status, 404);

  child.kill("SIGTERM");
  await Promise.race([once(child, "exit"), delay(3000)]);
});
