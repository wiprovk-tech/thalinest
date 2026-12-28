import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, LoaderCircle, LogOut, Mail, Phone, UserRound, X } from "lucide-react";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { getAuthProviderAvailability, isSupabaseConfigured, supabase } from "../lib/supabase";

interface AccountDialogProps {
  open: boolean;
  user: User | null;
  callbackError?: string;
  onClose: () => void;
  onOpenHousehold: () => void;
}

type AccountMode = "signin" | "signup";
type SignInMethod = "phone" | "email";


function withAuthTimeout<T>(request: Promise<T>, message: string, timeoutMs = 20000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error(message)), timeoutMs);
    request.then(
      (value) => { window.clearTimeout(timeout); resolve(value); },
      (caught) => { window.clearTimeout(timeout); reject(caught); },
    );
  });
}

function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message ? caught.message : fallback;
}

function isProviderDisabled(caught: unknown): boolean {
  const message = errorMessage(caught, "").toLowerCase();
  return message.includes("unsupported provider") || message.includes("provider is not enabled");
}

export default function AccountDialog({ open, user, callbackError = "", onClose, onOpenHousehold }: AccountDialogProps) {
  const [mode, setMode] = useState<AccountMode>("signin");
  const [method, setMethod] = useState<SignInMethod>("email");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [providerSettingsLoading, setProviderSettingsLoading] = useState(true);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [phoneAvailable, setPhoneAvailable] = useState(false);
  const [providerSettingsError, setProviderSettingsError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const phoneUnavailable = providerSettingsLoading || !phoneAvailable;
  const normalisedPhone = phone.trim().replace(/[^\d+]/g, "");

  useEffect(() => {
    if (!open || user || !isSupabaseConfigured) return;
    let active = true;
    setProviderSettingsLoading(true);
    setProviderSettingsError("");
    void getAuthProviderAvailability()
      .then((availability) => {
        if (!active) return;
        setGoogleAvailable(availability.google);
        setPhoneAvailable(availability.phone);
      })
      .catch((caught) => {
        if (!active) return;
        setGoogleAvailable(false);
        setPhoneAvailable(false);
        setProviderSettingsError(errorMessage(caught, "Unable to check Supabase sign-in settings."));
      })
      .finally(() => {
        if (active) setProviderSettingsLoading(false);
      });
    return () => { active = false; };
  }, [open, user]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (open && callbackError) {
      setError(callbackError);
      setMessage("");
      setBusy(false);
    }
  }, [open, callbackError]);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setError("");
      setMessage("");
    }
  }, [open]);

  if (!open) return null;

  function resetFeedback() {
    setError("");
    setMessage("");
  }

  async function handleGoogleSignIn() {
    resetFeedback();
    if (!googleAvailable) {
      setError("Google sign-in is not enabled in the connected Supabase project yet. Enable Google in Supabase Authentication → Sign In / Providers and add the app redirect URLs.");
      return;
    }
    if (!supabase) {
      setError("Supabase is not configured for this environment yet.");
      return;
    }

    setBusy(true);
    try {
      const isNativeApp = Capacitor.isNativePlatform();
      const redirectTo = isNativeApp
        ? "com.thalinest.app://auth/callback"
        : (import.meta.env.VITE_AUTH_REDIRECT_URL || window.location.origin);
      const { data, error: oauthError } = await withAuthTimeout(
        supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo, skipBrowserRedirect: true },
        }),
        "Google sign-in did not respond. Check the connection and try again.",
      );
      if (oauthError) throw oauthError;
      if (!data.url) {
        throw new Error("Supabase did not return a Google sign-in URL. Check the Google provider configuration.");
      }

      setMessage("Opening Google's secure sign-in page…");
      if (isNativeApp) {
        await Browser.open({ url: data.url });
        setBusy(false);
      } else {
        window.location.assign(data.url);
      }
    } catch (caught) {
      if (isProviderDisabled(caught)) {
        setGoogleAvailable(false);
        setError("Google sign-in is disabled in the connected Supabase project. Enable Google under Supabase Authentication → Sign In / Providers.");
      } else {
        setError(errorMessage(caught, "Unable to start Google sign-in."));
      }
      setMessage("");
      setBusy(false);
    }
  }

  async function sendPhoneOtp() {
    resetFeedback();
    if (!phoneAvailable) {
      setError("Phone OTP is not enabled in Supabase. Enable Phone sign-in and configure Twilio Verify under Authentication → Sign In / Providers.");
      return;
    }
    if (!supabase) {
      setError("Supabase is not configured for this environment yet.");
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(normalisedPhone)) {
      setError("Enter a valid number with its country code, for example +91 98765 43210.");
      return;
    }

    setBusy(true);
    try {
      const { error: otpError } = await withAuthTimeout(
        supabase.auth.signInWithOtp({ phone: normalisedPhone }),
        "SMS delivery did not respond. Check the connection and SMS provider settings.",
      );
      if (otpError) throw otpError;
      setPhone(normalisedPhone);
      setOtpSent(true);
      setOtp("");
      setResendCooldown(60);
      setMessage("A verification code has been requested for " + normalisedPhone + ".");
    } catch (caught) {
      if (isProviderDisabled(caught)) {
        setPhoneAvailable(false);
        setError("Phone sign-in is disabled in the connected Supabase project. No SMS was sent. Enable Phone and configure Twilio Verify in Supabase Authentication → Sign In / Providers.");
      } else {
        setError(errorMessage(caught, "Unable to send the verification code."));
      }
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendPhoneOtp();
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetFeedback();
    if (!supabase) {
      setError("Supabase is not configured for this environment yet.");
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the six-digit code sent to your phone.");
      return;
    }

    setBusy(true);
    try {
      const { error: verifyError } = await withAuthTimeout(
        supabase.auth.verifyOtp({ phone: normalisedPhone, token: otp.trim(), type: "sms" }),
        "Code verification did not respond. Please try again.",
      );
      if (verifyError) throw verifyError;
      onClose();
    } catch (caught) {
      setError(errorMessage(caught, "That code could not be verified. Try again."));
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetFeedback();
    if (!supabase) {
      setError("Supabase is not configured for this environment yet.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await withAuthTimeout(
          supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { display_name: displayName.trim() || null } },
          }),
          "Account creation did not respond. Please check your connection and try again.",
        );
        if (signUpError) throw signUpError;
        if (data.session) {
          setMessage("Your account is ready. You're signed in.");
          window.setTimeout(onClose, 700);
        } else {
          setMessage("Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: signInError } = await withAuthTimeout(
          supabase.auth.signInWithPassword({ email: email.trim(), password }),
          "Sign-in did not respond. Check your connection and try again.",
        );
        if (signInError) throw signInError;
        onClose();
      }
    } catch (caught) {
      setError(errorMessage(caught, "Unable to complete account access."));
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setBusy(true);
    setError("");
    try {
      const { error: signOutError } = await withAuthTimeout(
        supabase.auth.signOut(),
        "Sign-out did not respond. Please try again.",
      );
      if (signOutError) throw signOutError;
      onClose();
    } catch (caught) {
      setError(errorMessage(caught, "Unable to sign out."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sheet-backdrop account-backdrop" role="presentation" onClick={onClose}>
      <section className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title" onClick={(event) => event.stopPropagation()}>
        <div className="account-dialog-header">
          <div className="account-brand-mark"><UserRound size={22} /></div>
          <button className="icon-button" onClick={onClose} aria-label="Close account dialog"><X size={19} /></button>
        </div>

        {user ? (
          <div className="account-signed-in">
            <span className="eyebrow muted-eyebrow">YOUR THALINEST ACCOUNT</span>
            <h2 id="account-title">Welcome back.</h2>
            <p className="account-user-email">{user.phone ? <Phone size={15} /> : <Mail size={15} />} {user.phone ?? user.email ?? "Signed-in account"}</p>
            <p className="account-help">Your saved food preferences and weekly plans can sync with this account across your devices.</p>
            <button type="button" className="account-household-link" onClick={onOpenHousehold}><UserRound size={15}/> Open household</button>
            {error && <p className="auth-error-note" role="alert">{error}</p>}
            <button className="button button-primary full-button" onClick={handleSignOut} disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <LogOut size={16} />}
              Sign out
            </button>
          </div>
        ) : (
          <>
            <span className="eyebrow muted-eyebrow">YOUR KITCHEN, IN SYNC</span>
            <h2 id="account-title">{mode === "signup" ? "Create your account" : "Sign in to ThaliNest"}</h2>
            <p className="account-help">Save your favourite dishes, food preferences and weekly menu across devices.</p>

            {!isSupabaseConfigured && (
              <div className="form-message form-info">Account access is unavailable until the Supabase URL and publishable key are configured.</div>
            )}

            {(mode === "signin" || mode === "signup") && googleAvailable && (
              <div className="auth-provider-stack">
                <button type="button" className="auth-google-button" onClick={() => void handleGoogleSignIn()} disabled={busy || !isSupabaseConfigured}>
                  <span className="google-mark" aria-hidden="true">G</span>
                  Continue with Google
                </button>
                <div className="auth-divider"><span>OR SIGN IN WITH</span></div>
              </div>
            )}

            {providerSettingsLoading && isSupabaseConfigured && (
              <p className="auth-provider-unavailable" role="status">Checking available sign-in methods…</p>
            )}
            {!providerSettingsLoading && providerSettingsError && (
              <p className="auth-provider-unavailable" role="status">{providerSettingsError}</p>
            )}
            {(mode === "signin" || mode === "signup") && !providerSettingsLoading && !googleAvailable && !providerSettingsError && (
              <p className="auth-provider-unavailable" role="status">Google sign-in is not enabled in Supabase yet. Email and password sign-in remain available.</p>
            )}

            {mode === "signin" && (
              <div className="auth-method-switch" role="tablist" aria-label="Sign-in method">
                <button type="button" role="tab" aria-selected={method === "email"} className={method === "email" ? "is-active" : ""} onClick={() => { setMethod("email"); resetFeedback(); }}>Email &amp; password</button>
                <button type="button" role="tab" aria-selected={method === "phone"} className={method === "phone" ? "is-active" : ""} onClick={() => { setMethod("phone"); resetFeedback(); }} disabled={phoneUnavailable}>Phone OTP</button>
              </div>
            )}
            {mode === "signin" && !providerSettingsLoading && !phoneAvailable && (
              <p className="auth-provider-unavailable" role="status">Phone OTP is not ready. Enable Phone in Supabase Authentication → Sign In / Providers and configure Twilio Verify as the SMS provider.</p>
            )}

            {mode === "signin" && method === "phone" ? (
              <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="auth-phone-form">
                <label className="field-label" htmlFor="thalinest-phone">Mobile number</label>
                <input id="thalinest-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" disabled={otpSent} required />
                {phoneUnavailable && <p className="auth-phone-help">{providerSettingsLoading ? "Checking phone verification availability…" : "SMS OTP is unavailable until Phone auth and Twilio Verify are configured in Supabase."}</p>}
                {otpSent && (
                  <>
                    <label className="field-label" htmlFor="thalinest-otp">6-digit verification code</label>
                    <input id="thalinest-otp" type="text" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="Enter the code" required />
                  </>
                )}
                {error && <p className="auth-error-note" role="alert">{error}</p>}
                {message && <p className="auth-success-note" role="status">{message}</p>}
                <button className="button button-primary full-button" type="submit" disabled={busy || !isSupabaseConfigured || phoneUnavailable}>
                  {busy ? <LoaderCircle className="spin" size={16} /> : null}
                  {otpSent ? "Verify & sign in" : "Send OTP"}
                  {!busy && <ArrowRight size={16} />}
                </button>
                {otpSent && <div className="auth-phone-actions">
                  <button type="button" onClick={() => { setOtpSent(false); setOtp(""); setResendCooldown(0); resetFeedback(); }}>Change number</button>
                  <button type="button" onClick={() => void sendPhoneOtp()} disabled={busy || resendCooldown > 0}>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}</button>
                </div>}
              </form>
            ) : mode === "signin" ? (
              <form onSubmit={handleEmailSubmit} className="account-form auth-form">
                <label className="field-label" htmlFor="thalinest-email">Email address
                  <input id="thalinest-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
                </label>
                <label className="field-label" htmlFor="thalinest-password">Password
                  <input id="thalinest-password" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="At least 8 characters" />
                </label>
                {error && <p className="auth-error-note" role="alert">{error}</p>}
                {message && <p className="auth-success-note" role="status">{message}</p>}
                <button className="button button-primary full-button" type="submit" disabled={busy || !isSupabaseConfigured}>
                  {busy ? <LoaderCircle className="spin" size={16} /> : null} Sign in {!busy && <ArrowRight size={16} />}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailSubmit} className="account-form auth-form">
                {mode === "signup" && <label className="field-label" htmlFor="thalinest-display-name">Your name
                  <input id="thalinest-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" placeholder="Name (optional)" />
                </label>}
                <label className="field-label" htmlFor="thalinest-signup-email">Email address
                  <input id="thalinest-signup-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
                </label>
                <label className="field-label" htmlFor="thalinest-signup-password">Password
                  <input id="thalinest-signup-password" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" placeholder="At least 8 characters" />
                </label>
                {error && <p className="auth-error-note" role="alert">{error}</p>}
                {message && <p className="auth-success-note" role="status">{message}</p>}
                <button className="button button-primary full-button" type="submit" disabled={busy || !isSupabaseConfigured}>
                  {busy ? <LoaderCircle className="spin" size={16} /> : null} Create account {!busy && <ArrowRight size={16} />}
                </button>
              </form>
            )}

            {mode === "signin" && <button type="button" className="account-household-link" onClick={onOpenHousehold}><UserRound size={15}/> Household</button>}
            <p className="auth-account-link">
              {mode === "signin" ? "New to ThaliNest?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMethod("email"); setOtpSent(false); setOtp(""); resetFeedback(); }}>
                {mode === "signin" ? "Create an account with email" : "Sign in"}
              </button>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
