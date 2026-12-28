# ThaliNest authentication provider setup

The app now contains three sign-in routes:

- Google OAuth (Supabase Auth)
- Mobile number by SMS OTP (send code, then verify)
- Existing email/password sign-in and email/password account creation

The application code uses the Supabase publishable key only. Never place a Google client secret, SMS provider token, service-role key or other private credential in a `VITE_*` variable.

## Google OAuth

1. In Google Cloud Console, create or select an OAuth consent screen and a Web application OAuth client.
2. Add the Supabase callback URL to the Google OAuth client's authorised redirect URIs:

   `https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/callback`

3. In the Supabase Dashboard, open **Authentication → Sign In / Providers → Google**, enable Google and enter the Google client ID and client secret.
4. Open **Authentication → URL Configuration**. Set the Site URL to the deployed web/PWA origin and add the exact post-login URL(s) to the Redirect URLs allowlist.
5. Set `VITE_AUTH_REDIRECT_URL` to one of those allowlisted URLs when the deployed site needs a return path different from its origin. Leave it blank to use `window.location.origin`.
6. Test sign-in from the deployed HTTPS domain, including a return to the same page after consent.

Google credentials are not stored in the repository. The Android Capacitor wrapper still needs an explicit native deep-link / browser callback configuration before Google sign-in can be considered production-ready on Android; do not use an embedded WebView callback as a substitute.

## Mobile number OTP

1. In the Supabase Dashboard, open **Authentication → Sign In / Providers → Phone** and enable phone authentication.
2. Configure an SMS provider supported by Supabase (for example, Twilio, MessageBird or Vonage), including its account credentials and sender configuration.
3. Review the SMS template, OTP expiry and rate limits. Add CAPTCHA / abuse protection appropriate to the deployment before public launch.
4. The app expects phone numbers in E.164 format, including the country code (for India, for example, `+91...`).
5. Test both first-time phone account creation and returning-user sign-in, and confirm invalid/expired codes are rejected.

For India, arrange the required TRAI DLT registration, approved sender/header and message-template setup with the selected SMS provider before production SMS traffic. Supabase code in the app does not itself provision an SMS sender or pay for messages.

## Redirects and release checks

- Keep only the exact deployed URLs in Supabase's Redirect URLs allowlist.
- Configure the web/PWA return origin separately from Android deep links.
- Test on HTTPS in a normal browser, then test the Android browser handoff and app return after native deep linking is implemented.
- Verify provider rate limits, error handling, user creation, session persistence and sign-out before enabling sign-in for public users.

## Feature flags in the frontend build

The app now fails closed for providers that are not configured:

- `VITE_GOOGLE_OAUTH_ENABLED=true` only after Google is enabled in Supabase Auth, its client ID/secret are configured, and the deployed app URL is allowlisted.
- `VITE_PHONE_OTP_ENABLED=true` only after phone auth and a working SMS provider are configured in Supabase Auth.

Leave these values as `false` until the provider setup has been verified. The app intentionally displays an explanation instead of offering a provider that the Auth server rejects.

## Configure frontend build flags in GitHub Actions

After the provider setup has been completed and tested in Supabase, add these **Actions variables** in the GitHub repository settings (Settings → Secrets and variables → Actions → Variables):

- `VITE_GOOGLE_OAUTH_ENABLED=true`
- `VITE_PHONE_OTP_ENABLED=true`
- `VITE_AUTH_REDIRECT_URL=https://your-deployed-app.example` (only when different from the app origin)

These are public feature flags and redirect destinations, not secrets. Keep the Google OAuth client secret and SMS provider credentials inside the Supabase Auth provider settings. Both web CI and Android APK builds read the repository variables; missing variables default to disabled.
