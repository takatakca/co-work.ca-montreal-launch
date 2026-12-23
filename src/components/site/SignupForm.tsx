import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthLayout } from "@/components/site/AuthLayout";
import { siteConfig } from "@/config/site";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { spanishSignup, spanishAuthUnavailable } from "@/i18n/spanish-auth";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { dashboardPath, getSession, isValidEmail, loginPath, safeRedirect, sendSignupOtp, signInWithGoogle } from "@/lib/auth";
import { trackEvent } from "@/lib/analytics";

export function SignupForm({ lang }: { lang: Lang }) {
  const { t } = useT();
  const es = usePreferredLocale(lang) === "es";
  const copy = es ? spanishSignup : t.auth.signup;
  const lf = t.leadForm;
  const esOptions: Record<string,string> = {"Just me":"Solo yo","Day Pass":"Pase diario","Monthly Membership":"Membresía mensual","Dedicated Desk":"Escritorio dedicado","Private Office":"Oficina privada","Meeting Room":"Sala de reuniones"};

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", company: "",
    teamSize: "", interest: "", preferredLanguage: lang as string,
    consent: false, website: "", // honeypot
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);

  const getRedirect = () => {
    if (typeof window === "undefined") return null;
    return safeRedirect(new URL(window.location.href).searchParams.get("redirect"));
  };

  const onGoogle = async () => {
    setServerError(null);
    setGoogleBusy(true);
    try {
      const result = await signInWithGoogle(lang, getRedirect());
      if (result?.error) {
        setServerError(copy.errorGoogle);
        return;
      }
      // The provider can complete in-page or redirect; only navigate if
      // a real session exists in the non-redirect case.
      if (!result?.redirected) {
        const session = await getSession();
        if (session) {
          window.location.assign(getRedirect() ?? dashboardPath(lang));
        } else {
          setServerError(copy.errorGoogle);
        }
      }
    } catch {
      setServerError(copy.errorGoogle);
    } finally {
      setGoogleBusy(false);
    }
  };

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website) return; // honeypot triggered
    const errs: Record<string, string> = {};
    if (!form.firstName) errs.firstName = copy.required;
    if (!form.lastName) errs.lastName = copy.required;
    if (!isValidEmail(form.email)) errs.email = copy.invalidEmail;
    if (!form.consent) errs.consent = copy.consentError;
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setServerError(null);
    setStatus("sending");
    try {
      const { error } = await sendSignupOtp(form.email, {
        first_name: form.firstName,
        last_name: form.lastName,
        company: form.company || undefined,
        team_size: form.teamSize || undefined,
        workspace_interest: form.interest || undefined,
        preferred_language: (form.preferredLanguage as Lang) || lang,
      }, lang);
      if (error) {
        setStatus("error");
        const msg = error.message?.toLowerCase() ?? "";
        if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
          setServerError(copy.errorExists);
        } else {
          setServerError(copy.errorGeneric);
        }
        return;
      }
      trackEvent("signup_completed", { lang, step: "otp_sent" });
      setStatus("sent");
    } catch {
      // Never leave sign-up stuck when the auth provider is unavailable.
      setStatus("error");
      setServerError(copy.errorGeneric);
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
            {copy.successBody.replace("{email}", form.email)}
          </p>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground">{copy.sub}</p>
          <Button type="button" variant="outline" className="mt-6 w-full" onClick={onGoogle} disabled={googleBusy}>
            {googleBusy
              ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{copy.sending}</>)
              : (<><svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.5-4.8 9.5-8.6 0-.6-.1-1-.2-1.7H12z"/></svg> {copy.google}</>)}
          </Button>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> {copy.or} <span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {/* Honeypot */}
            <input
              type="text" name="website" tabIndex={-1} autoComplete="off"
              aria-hidden="true" value={form.website}
              onChange={(e) => set("website", e.target.value)}
              style={{ position: "absolute", left: "-10000px", width: 1, height: 1 }}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field label={copy.firstName} error={errors.firstName}>
                <Input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" required />
              </Field>
              <Field label={copy.lastName} error={errors.lastName}>
                <Input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" required />
              </Field>
            </div>

            <Field label={copy.email} error={errors.email}>
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" required />
            </Field>

            <Field label={copy.company}>
              <Input value={form.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={copy.teamSize}>
                <Select value={form.teamSize} onValueChange={(v) => set("teamSize", v)}>
                  <SelectTrigger><SelectValue placeholder={es ? "Seleccionar" : lf.select} /></SelectTrigger>
                  <SelectContent>
                    {lf.teamSizeOptions.map((o) => <SelectItem key={o} value={o}>{es ? (esOptions[o] ?? o) : o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={copy.interest}>
                <Select value={form.interest} onValueChange={(v) => set("interest", v)}>
                  <SelectTrigger><SelectValue placeholder={es ? "Seleccionar" : lf.select} /></SelectTrigger>
                  <SelectContent>
                    {lf.interestOptions.map((o) => <SelectItem key={o} value={o}>{es ? (esOptions[o] ?? o) : o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field label={copy.preferredLanguage}>
              <Select value={form.preferredLanguage} onValueChange={(v) => set("preferredLanguage", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <label className="flex items-start gap-3 text-sm">
              <Checkbox
                checked={form.consent}
                onCheckedChange={(v) => set("consent", v === true)}
                aria-invalid={!!errors.consent}
              />
              <span className="text-muted-foreground">{copy.consent}</span>
            </label>
            {errors.consent && <p className="text-sm text-destructive">{errors.consent}</p>}

            {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

            <Button type="submit" disabled={status === "sending"} className="w-full">
              {status === "sending"
                ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{copy.sending}</>)
                : copy.submit}
            </Button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            {copy.haveAccount}{" "}
            <Link to={loginPath(lang)} className="text-brand underline underline-offset-2">
              {copy.loginLink}
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}

function Field({
  label, error, children,
}: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
