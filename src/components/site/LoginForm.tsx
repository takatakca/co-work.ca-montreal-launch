import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/site/AuthLayout";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { isValidEmail, sendLoginOtp, signupPath } from "@/lib/auth";
import { trackEvent } from "@/lib/analytics";

export function LoginForm({ lang }: { lang: Lang }) {
  const { t } = useT();
  const copy = t.auth.login;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) { setError(copy.errorInvalid); return; }
    setStatus("sending");
    const { error } = await sendLoginOtp(email, lang);
    if (error) {
      setStatus("error");
      const msg = error.message?.toLowerCase() ?? "";
      if (msg.includes("not found") || msg.includes("signup")) setError(copy.errorNotFound);
      else setError(copy.errorGeneric);
      return;
    }
    trackEvent("login_completed", { lang, step: "otp_sent" });
    setStatus("sent");
  };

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
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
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
