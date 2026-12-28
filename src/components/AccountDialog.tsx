import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, LoaderCircle, LogOut, Mail, Phone, UserRound, X } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface AccountDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
}

type AccountMode = "signin" | "signup";
type SignInMethod = "phone" | "email";

export default function AccountDialog({ open, user, onClose }: AccountDialogProps) {
  const [mode, setMode] = useState<AccountMode>("signin");
  const [method, setMethod] = useState<SignInMethod>("phone");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const normalisedPhone = phone.trim().replace(/[^\d+]/g, "");

  function resetFeedback() {
    setError("");
    setMessage("");
  }

  async function handleGoogleSignIn() {
    resetFeedback();
    if (!supabase) {
      setError("Supabase is not configured for this environment yet.");
      return;
    }
    setBusy(true);
    try {
      const redirectTo = import.meta.env.VITE_AUTH_REDIRECT_URL || window.location.origin;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (oauthError) throw oauthError;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start Google sign-in.");
      setBusy(false);
    }
  }

  async function sendPhoneOtp() {
    resetFeedback();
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
      const { error: otpError } = await supabase.auth.signInWithOtp({ phone: normalisedPhone });
      if (otpError) throw otpError;
      setPhone(normalisedPhone);
      setOtpSent(true);
      setOtp("");
      setMessage("A six-digit code has been sent to " + normalisedPhone + ".");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send the verification code.");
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
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: normalisedPhone,
        token: otp.trim(),
        type: "sms",
      });
      if (verifyError) throw verifyError;
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That code could not be verified. Try again.");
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
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() || null } },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          setMessage("Your account is ready. You're signed in.");
          window.setTimeout(onClose, 700);
        } else {
          setMessage("Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        onClose();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete account access.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setBusy(true);
    setError("");
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign out.");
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
              <div className="form-message form-info">
                Account access becomes available after the Supabase URL and publishable key are configured for this app.
              </div>
            )}

            {mode === "signin" && (
              <div className="auth-provider-stack">
                <button type="button" className="auth-google-button" onClick={() => void handleGoogleSignIn()} disabled={busy || !isSupabaseConfigured}>
                  <span className="google-mark" aria-hidden="true">G</span>
                  {busy ? "Connecting…" : "Continue with Google"}
                </button>
                <div className="auth-divider"><span>OR CONTINUE WITH</span></div>
              </div>
            )}

            {mode === "signin" && (
              <div className="auth-method-switch" role="tablist" aria-label="Sign-in method">
                <button type="button" role="tab" aria-selected={method === "phone"} className={method === "phone" ? "is-active" : ""} onClick={() => { setMethod("phone"); resetFeedback(); }}>Phone OTP</button>
                <button type="button" role="tab" aria-selected={method === "email"} className={method === "email" ? "is-active" : ""} onClick={() => { setMethod("email"); resetFeedback(); }}>Email &amp; password</button>
              </div>
            )}

            {method === "phone" && mode === "signin" ? (
              <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="auth-phone-form">
                <label className="field-label" htmlFor="thalinest-phone">Mobile number</label>
                <input id="thalinest-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" disabled={otpSent} required />
                <p className="auth-phone-help">Include your country code. We’ll send a one-time sign-in code by SMS.</p>
                {otpSent && (
                  <>
                    <label className="field-label" htmlFor="thalinest-otp">6-digit verification code</label>
                    <input id="thalinest-otp" type="text" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="Enter the code" required />
                  </>
                )}
                {error && <p className="auth-error-note" role="alert">{error}</p>}
                {message && <p className="auth-success-note" role="status">{message}</p>}
                <button className="button button-primary full-button" type="submit" disabled={busy || !isSupabaseConfigured}>
                  {busy ? <LoaderCircle className="spin" size={16} /> : null}
                  {otpSent ? "Verify & sign in" : "Send OTP"}
                  {!busy && <ArrowRight size={16} />}
                </button>
                {otpSent && <div className="auth-phone-actions">
                  <button type="button" onClick={() => { setOtpSent(false); setOtp(""); resetFeedback(); }}>Change number</button>
                  <button type="button" onClick={() => void sendPhoneOtp()} disabled={busy}>Resend code</button>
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
