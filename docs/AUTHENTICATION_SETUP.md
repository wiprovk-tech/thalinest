# ThaliNest authentication provider setup

ThaliNest uses Supabase Auth directly from the React client. Provider availability is read from the public Supabase Auth settings endpoint at runtime:
- Google is offered only when `external.google` is enabled.
- Phone OTP is offered only when `external.phone` is enabled and `sms_provider` is configured.

The browser client uses only the Supabase URL and publishable key. Never put a Supabase service-role key, Google client secret, or SMS provider secret in Vite environment variables or the repository.

## 1. Configure the Supabase application URLs

In Supabase Dashboard, open **Authentication → URL Configuration**.

Set the Site URL to the production website:
```text
https://thalinest.in
```

Add these Redirect URLs:
```text
https://thalinest.in/**
https://www.thalinest.in/**
https://thalinest-git-feature-thalinest-foundation-vijay-df39.vercel.app/**
http://localhost:5173/**
```

Add any additional Vercel preview origin you actually use. Supabase only redirects to URLs on the allowlist.

For the Android app, the native callback is `com.thalinest.app://auth/callback`. Add this exact URI to the Supabase Redirect URLs list. The Android build adds the matching intent filter and opens Google OAuth in a system browser tab before returning to the app.

## 2. Configure Google sign-in

1. Open Google Cloud Console → Google Auth Platform → Clients.
2. Create a **Web application** OAuth client.
3. Add these Authorized JavaScript origins:
   - `https://thalinest.in`
   - `https://www.thalinest.in`
   - `https://thalinest-git-feature-thalinest-foundation-vijay-df39.vercel.app`
4. In Supabase Dashboard → Authentication → Sign In / Providers → Google, copy the exact callback URL shown there.
5. Add that exact URL to the Google OAuth client's Authorized redirect URIs. For this project it is expected to be:
   `https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/callback`
   Confirm it against the callback URI displayed by Supabase before saving.
6. Copy the Google Client ID and Client Secret into the Google provider settings in Supabase Dashboard, then enable Google and save.

Do not put the Google Client Secret in Vercel frontend environment variables.

## 3. Configure phone OTP with 2Factor

ThaliNest uses Supabase Auth to generate and verify phone OTPs, while a Supabase Edge Function securely forwards the generated code to 2Factor for delivery. Do not configure 2Factor's separately generated OTP/session as the authentication authority: Supabase must remain responsible for verification.

1. Create a 2Factor account and obtain its API key.
2. Complete the Indian DLT Principal Entity, sender/header and OTP content-template registration required for your SMS route. 2Factor advertises DLT registration assistance. Use the exact approved template name and variable format supplied in your 2Factor dashboard.
3. Confirm that the approved template accepts the OTP as its first variable. 2Factor's current official API example uses `POST https://2factor.in/API/V1/OTP/SEND` with `to`, `template_name`, and `var1`; ThaliNest passes Supabase's OTP in `var1`.
4. Deploy the Edge Function `thalinest-send-sms` (it is included in this repository) to the Supabase project. Its endpoint is:
   `https://xswntgjcbcnyrrhxlatg.supabase.co/functions/v1/thalinest-send-sms`
5. In Supabase Dashboard → Edge Functions → Secrets, set these server-side secrets:
   - `TWOFACTOR_API_KEY`: your 2Factor API key.
   - `TWOFACTOR_TEMPLATE_NAME`: the exact approved template name configured with 2Factor.
   - `SEND_SMS_HOOK_SECRET`: the signing secret created for the Supabase Send SMS Hook. Copy the same complete value (including the `v1,whsec_` prefix) into this Edge Function secret.
6. In Supabase Dashboard → Authentication → Hooks, create an **HTTP Send SMS Hook** pointing to the Edge Function URL above. Use the generated Standard Webhooks signing secret and make sure the identical secret is set as `SEND_SMS_HOOK_SECRET` in Edge Function secrets. The function's JWT verification is disabled intentionally; it verifies Supabase's signed webhook headers itself.
7. In Supabase Dashboard → Authentication → Sign In / Providers → Phone, enable Phone sign-in. Keep phone confirmation enabled. Do not put any 2Factor key or hook secret in Vite variables, Git, or browser code.
8. Set suitable SMS rate limits and CAPTCHA protection before public launch.

The Edge Function accepts only signed Supabase hook requests, validates the phone number and OTP format, forwards the existing OTP to 2Factor, and does not log the phone number, OTP, or provider response body. It fails closed if any required secret is missing or the provider does not confirm a `sent` result.

## 4. Verify provider status

Open:
```text
https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/settings
```

The public settings should report `external.google: true` for Google and `external.phone: true` for phone sign-in. The custom Send SMS Hook configuration is not exposed through this public endpoint, so an enabled Phone provider alone does not prove the hook and 2Factor credentials are configured. ThaliNest detects whether Phone auth is enabled; the real SMS smoke test below is required to confirm delivery.

## 5. Smoke-test

- Google: test account selection, consent, redirect back to ThaliNest, and a persisted signed-in session.
- Phone: use an E.164 number (for example `+91...`), request an OTP, confirm the SMS contains the Supabase-generated code, verify it in ThaliNest, and confirm the signed-in account shows the phone number.
- Test both with a new account and an existing account.
- Confirm sign-out and sign-in again.
- Confirm 2Factor reports successful delivery and that Supabase accepts the same code.
- Do not launch publicly until real SMS delivery and the full authentication round trip have been tested.

References:
- [2Factor SMS and OTP API](https://2factor.in/v4/services/bulk-sms-api.html)
- [Supabase Send SMS Hook](https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook)
- [Supabase Auth Hooks security and setup](https://supabase.com/docs/guides/auth/auth-hooks)
