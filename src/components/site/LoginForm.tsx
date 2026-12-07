import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/site/AuthLayout";
import { siteConfig } from "@/config/site";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { spanishLogin, spanishAuthUnavailable } from "@/i18n/spanish-auth";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { dashboardPath, getSession, isValidEmail, safeRedirect, sendLoginOtp, signInWithGoogle, signupPath } from "@/lib/auth";
import { trackEvent } from "@/lib/analytics";

function getRedirectParam(): string | null {
  if (typeof window === "undefined") return null;
  return safeRedirect(new URL(window.location.href).searchParams.get("redirect"));
}

export function LoginForm({ lang }: { lang: Lang }) {
  const { t } = useT();
  const es = usePreferredLocale(lang) === "es";
  const copy = es ? spanishLogin : t.auth.login;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) { setError(copy.errorInvalid); return; }
    setStatus("sending");
    try {
      const { error } = await sendLoginOtp(email, lang, getRedirectParam());
      if (error) {
        setStatus("error");
        const msg = error.message?.toLowerCase() ?? "";
        if (msg.includes("not found") || msg.includes("signup")) setError(copy.errorNotFound);
        else setError(copy.errorGeneric);
        return;
      }
      trackEvent("login_completed", { lang, step: "otp_sent" });
      setStatus("sent");
    } catch {
      // Missing/disconnected auth provider must not strand the login form.
      setStatus("error");
      setError(copy.errorGeneric);
    }
  };

  const onGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      const result = await signInWithGoogle(lang, getRedirectParam());
      if (result?.error) {
        setError(copy.errorGoogle);
        return;
      }
      // Some providers return tokens without redirecting the browser.
      if (!result?.redirected) {
        const session = await getSession();
        if (session) {
          window.location.assign(getRedirectParam() ?? dashboardPath(lang));
        } else {
          setError(copy.errorGoogle);
        }
      }
    } catch {
      setError(copy.errorGoogle);
    } finally {
      setGoogleBusy(false);
    }
  };

  if (!siteConfig.authEnabled) {
    return (
      <AuthLayout lang={lang} eyebrow={copy.eyebrow} title={copy.title}>
        <p role="status" className="rounded-2xl border border-border bg-secondary p-6 text-sm text-muted-foreground">
          {es ? spanishAuthUnavailable : lang === "fr"
            ? "Les comptes seront disponibles lorsque la connexion sécurisée TAKATAK sera activée. Aucune inscription ni connexion n'est ouverte actuellement."
            : "Accounts will be available once secure TAKATAK access is connected. Sign-in and registration are not open yet."}
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout lang={lang} eyebrow={copy.eyebrow} title={copy.title}>
      {status === "sent" ? (
        <div className="rounded-2xl border border-border bg-surface p-6" role="status" aria-live="polite">
          <MailCheck className="h-8 w-8 text-brand" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl">{copy.successTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.successBody.replace("{email}", email)}
          </p>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground">{copy.sub}</p>

          <Button
            type="button"
            variant="outline"
            className="mt-6 w-full"
            onClick={onGoogle}
            disabled={googleBusy}
          >
            {googleBusy
              ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{copy.sending}</>)
              : (<><GoogleIcon /> {copy.google}</>)}
          </Button>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> {copy.or} <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="login-email" className="mb-1.5 block text-sm">{copy.email}</Label>
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? "login-error" : undefined}
              />
            </div>
            {error && <p id="login-error" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={status === "sending"} className="w-full">
              {status === "sending"
                ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{copy.sending}</>)
                : copy.submit}
            </Button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            {copy.noAccount}{" "}
            <Link to={signupPath(lang)} className="text-brand underline underline-offset-2">
              {copy.signupLink}
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.5-4.8 9.5-8.6 0-.6-.1-1-.2-1.7H12z"/>
    </svg>
  );
}
