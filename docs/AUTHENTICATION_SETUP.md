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

## 3. Configure phone OTP

1. Create an account with a Supabase-supported SMS provider (Twilio, Twilio Verify, MessageBird, Vonage, or community-supported TextLocal).
2. In Supabase Dashboard → Authentication → Sign In / Providers → Phone, enable Phone.
3. Select your SMS provider and enter its credentials directly in the Supabase provider settings.
4. Keep phone confirmation enabled so users must verify the SMS code.
5. Set suitable SMS rate limits and CAPTCHA protection before public launch.
6. For Indian phone numbers, confirm that the SMS provider and sender/template comply with applicable local requirements (including TRAI/DLT where relevant).

Twilio Verify is a suitable OTP-oriented option. Use the provider-specific credentials requested by Supabase; never commit them to Git or expose them in browser code.

## 4. Verify provider status

Open:
```text
https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/settings
```

The public settings should report `external.google: true` for Google. For phone OTP, they should report `external.phone: true` and a non-empty `sms_provider`. ThaliNest checks those fields on its account screen, so no Vite feature-flag rebuild is required after the providers are configured.

## 5. Smoke-test

- Google: test account selection, consent, redirect back to ThaliNest, and a persisted signed-in session.
- Phone: test an E.164 number (for example `+91...`), receive the OTP, verify it, and confirm the signed-in account shows the phone number.
- Test both with a new account and an existing account.
- Confirm sign-out and sign-in again.
- Do not launch publicly until real SMS delivery and the full redirect round trip have been tested.
