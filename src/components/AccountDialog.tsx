import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, LoaderCircle, LogOut, Mail, UserRound, X } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface AccountDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
}

export default function AccountDialog({ open, user, onClose }: AccountDialogProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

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
      setError(caught instanceof Error ? caught.message : "Unable to complete sign-in.");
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
            <p className="account-user-email"><Mail size={15} /> {user.email ?? "Signed-in account"}</p>
            <p className="account-help">Your saved food preferences can sync with this account across your devices.</p>
            {error && <p className="form-message form-error" role="alert">{error}</p>}
            <button className="button button-primary full-button" onClick={handleSignOut} disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <LogOut size={16} />}
              Sign out
            </button>
          </div>
        ) : (
          <>
            <span className="eyebrow muted-eyebrow">YOUR KITCHEN, IN SYNC</span>
            <h2 id="account-title">{mode === "signin" ? "Sign in to ThaliNest" : "Create your account"}</h2>
            <p className="account-help">Keep your food preferences and saved dishes with you.</p>

            {!isSupabaseConfigured && (
              <div className="form-message form-info">
                Account access becomes available after the Supabase URL and publishable key are configured for this app.
              </div>
            )}

            <form onSubmit={handleSubmit} className="account-form">
              {mode === "signup" && (
                <label className="field-label">Your name
                  <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" placeholder="Name (optional)" />
                </label>
              )}
              <label className="field-label">Email address
                <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
              </label>
              <label className="field-label">Password
                <input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="At least 8 characters" />
              </label>
              {error && <p className="form-message form-error" role="alert">{error}</p>}
              {message && <p className="form-message form-success" role="status">{message}</p>}
              <button className="button button-primary full-button" type="submit" disabled={busy || !isSupabaseConfigured}>
                {busy ? <LoaderCircle className="spin" size={16} /> : null}
                {mode === "signin" ? "Sign in" : "Create account"}
                {!busy && <ArrowRight size={16} />}
              </button>
            </form>
            <p className="account-switch">
              {mode === "signin" ? "New to ThaliNest?" : "Already have an account?"}
              {" "}
              <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setMessage(""); }}>
                {mode === "signin" ? "Create account" : "Sign in"}
              </button>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
