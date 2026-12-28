import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

type HookPayload = {
  user?: { phone?: unknown };
  sms?: { otp?: unknown };
};

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function normaliseHookSecret(value: string): string {
  return value.trim().replace(/^v1,whsec_/, "");
}

function verifyHook(payload: string, headers: Record<string, string>, configuredSecrets: string) {
  const secrets = configuredSecrets
    .split("|")
    .map(normaliseHookSecret)
    .filter(Boolean);

  for (const secret of secrets) {
    try {
      return new Webhook(secret).verify(payload, headers) as HookPayload;
    } catch {
      // Try the next active secret to support safe webhook-secret rotation.
    }
  }

  throw new Error("Invalid webhook signature");
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const hookSecret = Deno.env.get("SEND_SMS_HOOK_SECRET");
  const apiKey = Deno.env.get("TWOFACTOR_API_KEY");
  const templateName = Deno.env.get("TWOFACTOR_TEMPLATE_NAME");

  if (!hookSecret || !apiKey || !templateName) {
    console.error("2Factor SMS hook is missing required server-side secrets");
    return jsonResponse(500, { error: "SMS provider is not configured" });
  }

  const payloadText = await request.text();
  if (payloadText.length > 20_000) {
    return jsonResponse(413, { error: "Payload too large" });
  }

  let hookEvent: HookPayload;
  try {
    hookEvent = verifyHook(payloadText, Object.fromEntries(request.headers), hookSecret);
  } catch {
    return jsonResponse(401, { error: "Invalid webhook signature" });
  }

  const phone = hookEvent.user?.phone;
  const otp = hookEvent.sms?.otp;

  if (typeof phone !== "string" || !/^\+[1-9]\d{7,14}$/.test(phone)) {
    return jsonResponse(400, { error: "Hook payload contains an invalid phone number" });
  }
  if (typeof otp !== "string" || !/^\d{4,10}$/.test(otp)) {
    return jsonResponse(400, { error: "Hook payload contains an invalid OTP" });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4_000);

  try {
    const providerResponse = await fetch("https://2factor.in/API/V1/OTP/SEND", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        to: phone,
        template_name: templateName,
        var1: otp,
      }),
      signal: controller.signal,
    });

    let providerResult: { status?: unknown } | null = null;
    try {
      providerResult = await providerResponse.json();
    } catch {
      providerResult = null;
    }

    if (!providerResponse.ok || providerResult?.status !== "sent") {
      console.error("2Factor SMS request failed", { httpStatus: providerResponse.status });
      return jsonResponse(502, { error: "SMS delivery provider rejected the request" });
    }

    return jsonResponse(200, {});
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    console.error(timedOut ? "2Factor SMS request timed out" : "2Factor SMS request could not be completed");
    return jsonResponse(502, { error: "SMS delivery could not be completed" });
  } finally {
    clearTimeout(timeout);
  }
});
