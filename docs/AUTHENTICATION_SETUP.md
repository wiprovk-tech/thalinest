# ThaliNest authentication provider setup

ThaliNest uses Supabase Auth directly from the React client. Provider availability is read from the public Supabase Auth settings endpoint at runtime:
- Google is offered only when `external.google` is enabled.
- Phone OTP is offered only when `external.phone` is enabled and `sms_provider` is configured (for this setup, Twilio Verify).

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

## 3. Configure phone OTP with Twilio Verify

ThaliNest uses Supabase's native Twilio Verify phone provider. Twilio generates and verifies the OTP; Supabase Auth manages the user identity and application session. No custom SMS Edge Function is required.

1. Sign in to the [Twilio Console](https://console.twilio.com/).
2. Open **Verify → Services** and create a verification service named **ThaliNest** (or another clear name).
3. Set the verification code length to **6 digits** to match ThaliNest's OTP input, then save the service.
4. Copy the service SID. It begins with `VA` and is 34 characters long.
5. If you previously created a custom Send SMS Hook pointing to the old ThaliNest 2Factor function, remove or disable that hook under **Authentication → Hooks**. Twilio Verify is the native provider and must not be routed through that old hook.
6. Open the [Supabase Authentication Providers page](https://supabase.com/dashboard/project/xswntgjcbcnyrrhxlatg/auth/providers).
7. Expand **Phone**, enable phone sign-in, and choose **Twilio Verify** as the Phone Provider.
8. In the Twilio Verify provider fields, enter your Twilio **Account SID** (`AC...`), **Auth Token**, and the Verification Service SID (`VA...`) in **Twilio Verify Service ID**. Save the provider settings. Keep these credentials only in Supabase's provider settings; never put them in Vite variables, Git, or browser code.
9. In Twilio Verify, check that SMS is enabled and India is allowed for the service/account. Confirm your account has an active billing method and sufficient balance/usage allowance.
10. Set conservative OTP request limits and configure CAPTCHA in Supabase before public launch.

With Twilio Verify, Twilio creates the verification code. The code expiry and message content are configured in Twilio Verify rather than in the Supabase SMS template. Twilio Verify also has its own rate limits. See the official Supabase and Twilio guides below.

**India delivery note:** Twilio documents two India routes. International routing uses random ILDO-approved short codes and does not require DLT registration; domestic routing requires entity and sender-ID registration on a telecom DLT portal. Confirm which route your Twilio account will use for India and follow the required registration and template rules for that route. Delivery and pricing can vary by route and carrier.

## 4. Verify provider status

Open:
```text
https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/settings
```

The public settings should report `external.google: true` for Google and `external.phone: true` plus a non-empty `sms_provider` for phone sign-in. ThaliNest checks these settings at runtime, so the Phone OTP option appears only when Phone auth and a native SMS provider are enabled. These settings do not prove delivery to an Indian handset; the real SMS test below is required.

## 5. Smoke-test

- Google: test account selection, consent, redirect back to ThaliNest, and a persisted signed-in session.
- Phone: use an E.164 number (for example `+91...`), request an OTP, confirm Twilio Verify sends the code, verify it in ThaliNest, and confirm the signed-in account shows the phone number.
- Test both with a new account and an existing account.
- Confirm sign-out and sign-in again.
- Confirm the Twilio Verify attempt is approved and ThaliNest receives a signed-in Supabase session.
- Do not launch publicly until real SMS delivery and the full authentication round trip have been tested.

References:
- [Supabase phone sign-in and Twilio Verify](https://supabase.com/docs/guides/auth/phone-login)
- [Twilio Verify Services](https://www.twilio.com/docs/verify/api/service)
- [Twilio India SMS guidelines](https://www.twilio.com/en-us/guidelines/in/sms)
