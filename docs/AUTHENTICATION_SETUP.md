# ThaliNest authentication provider setup

ThaliNest uses Supabase Auth directly from the React client. Provider availability is read from the public Supabase Auth settings endpoint at runtime:
- Google is offered only when `external.google` is enabled.
- Google single sign-on is offered only when `external.google` is enabled.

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

## 3. Email and Google sign-in

ThaliNest currently supports email/password accounts and Google single sign-on. Phone-based sign-in and SMS delivery are not enabled for the current release.

- Email/password signup and sign-in use Supabase Auth directly. Hosted Supabase projects require email confirmation by default unless you change that setting.
- For production email delivery, configure a custom SMTP provider under Supabase Authentication → SMTP Settings and test confirmation and password-reset emails.
- Google is optional. Follow the Google OAuth setup above, enable Google under Authentication → Sign In / Providers, and add the exact redirect URLs used by the web app and Android app.
- Keep OAuth client secrets and SMTP credentials in Supabase settings, never in Vite variables or Git.

## 4. Verify provider status

Open:
```text
https://xswntgjcbcnyrrhxlatg.supabase.co/auth/v1/settings
```

The public settings should report `external.google: true` when Google sign-in is enabled. ThaliNest checks this setting at runtime. Email/password availability is controlled by Supabase's email provider settings.

## 5. Smoke-test

- Email: create an account, confirm the email link, and sign in with the password.
- Google: test account selection, consent, redirect back to ThaliNest, and a persisted signed-in session.
- Test sign-out and sign-in again.
- Do not launch publicly until the confirmation email and full Google redirect round trip have been tested.

References:
- [Supabase email authentication](https://supabase.com/docs/guides/auth/passwords)
- [Supabase SMTP configuration](https://supabase.com/docs/guides/auth/auth-smtp)
- [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google)
