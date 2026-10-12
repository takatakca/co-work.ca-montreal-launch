import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { categories } from "@/data/categories";
import type { Lang } from "@/i18n/translations";
import { siteConfig } from "@/config/site";
import { apiFetch, hasBackend } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";

export function OperatorForm({ lang }: { lang: Lang }) {
  const f = M.operatorPage.fields;
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const requestId = useRef<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    const fullName = String(fd.get("fullName") || "").trim();
    const email = String(fd.get("email") || "").trim();
    if (!fullName) next.fullName = lang === "fr" ? "Requis" : "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = lang === "fr" ? "Courriel invalide" : "Enter a valid email";
    if (!fd.get("consent")) next.consent = lang === "fr" ? "Consentement requis" : "Please accept to continue";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // Honeypot — silently succeed for bots.
    if (String(fd.get("website") || "").trim() !== "") { setDone(true); return; }

    const [firstName, ...rest] = fullName.split(" ");
    const lastName = rest.join(" ") || "—";
    const spaceType = String(fd.get("spaceType") || "");
    const role = String(fd.get("role") || "");
    const count = String(fd.get("count") || "");
    const hood = String(fd.get("neighborhood") || "");
    const note = String(fd.get("message") || "");
    const message = [
      `Operator onboarding request`,
      `Role: ${role || "—"}`,
      `Space type: ${spaceType || "—"}`,
      `Spaces/rooms: ${count || "—"}`,
      note && `Notes: ${note}`,
    ].filter(Boolean).join("\n");

    setSubmitting(true);
    setError(null);
    try {
      let saved = false;
      if (hasBackend() && (siteConfig.coworkTenantApiEnabled || siteConfig.legacyLeadsEnabled)) {
        if (siteConfig.coworkTenantApiEnabled && !requestId.current) {
          requestId.current = typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : null;
        }
        const res = await apiFetch(
          siteConfig.coworkTenantApiEnabled ? "/api/v1/cowork/leads" : "/api/leads",
          {
            method: "POST",
            headers: siteConfig.coworkTenantApiEnabled && requestId.current
              ? { "X-Request-Id": requestId.current }
              : undefined,
            body: JSON.stringify({
              firstName, lastName, email,
              phone: String(fd.get("phone") || "") || null,
              company: String(fd.get("company") || "") || null,
              teamSize: count || null,
              workspaceInterest: `operator:${spaceType || "unspecified"}`,
              preferredNeighborhood: hood || null,
              message,
              language: lang,
              sourcePage: typeof window !== "undefined" ? window.location.pathname : null,
              ...(siteConfig.coworkTenantApiEnabled ? { requestKind: "operator", consent: true } : {}),
            }),
          },
        );
        if (!res.ok) throw new Error(res.error ?? "request_failed");
        saved = true;
      } else if (siteConfig.legacyLeadsEnabled && siteConfig.authEnabled) {
        const { error: dbError } = await supabase.from("workspace_leads").insert({
          first_name: firstName,
          last_name: lastName,
          email,
          phone: String(fd.get("phone") || "") || null,
          company: String(fd.get("company") || "") || null,
          team_size: count || null,
          workspace_interest: `operator:${spaceType || "unspecified"}`,
          preferred_neighborhood: hood || null,
          message,
          source_path: typeof window !== "undefined" ? window.location.pathname : null,
          language: lang,
        });
        if (dbError) throw dbError;
        saved = true;
      }
      if (!saved) throw new Error(
        lang === "fr"
          ? "Le formulaire n'est pas encore connecté. Veuillez réessayer plus tard."
          : "The form is not connected yet. Please try again later."
      );
      setDone(true);
      trackEvent("operator_onboarding_submit", { lang, spaceType, role });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!siteConfig.coworkTenantApiEnabled && !siteConfig.legacyLeadsEnabled) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8" role="status">
        <h2 className="text-2xl">{lang === "fr" ? "Inscription des partenaires bientôt disponible" : "Partner onboarding coming soon"}</h2>
        <p className="mt-3 text-muted-foreground">{lang === "fr" ? "Nous activons un formulaire sécurisé. Les demandes ne sont pas enregistrées pour le moment." : "We are connecting secure applications. Submissions are not accepted yet."}</p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {M.operatorPage.formTitle[lang]}
      </div>

      {done ? (
        <div className="mt-6 rounded-2xl bg-secondary p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-brand" aria-hidden="true" />
          <h2 className="mt-3 text-2xl">{M.operatorPage.successTitle[lang]}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{M.operatorPage.successBody[lang]}</p>
          <Button asChild variant="outline" className="mt-6 gap-2 rounded-full">
            <Link to={lang === "fr" ? "/fr/espace-coworking/montreal-qc" : "/"}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {lang === "fr" ? "Retour à l'accueil" : "Back to home"}
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label={f.fullName[lang]} name="fullName" required error={errors.fullName} />
          <Field label={f.email[lang]} name="email" type="email" required error={errors.email} />
          <Field label={f.phone[lang]} name="phone" type="tel" />
          <Field label={f.company[lang]} name="company" />
          <div>
            <Label className="mb-1.5 block text-sm">{f.role[lang]}</Label>
            <Select name="role">
              <SelectTrigger><SelectValue placeholder={lang === "fr" ? "Sélectionner" : "Select"} /></SelectTrigger>
              <SelectContent>
                {M.operatorPage.roles[lang].map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">{f.spaceType[lang]}</Label>
            <Select name="spaceType">
              <SelectTrigger><SelectValue placeholder={lang === "fr" ? "Sélectionner" : "Select"} /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name[lang]}{c.status === "coming_soon" ? ` — ${lang === "fr" ? "bientôt" : "coming soon"}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Field label={f.neighborhood[lang]} name="neighborhood" />
          <Field label={f.count[lang]} name="count" />
          <div className="sm:col-span-2">
            <Label htmlFor="op-message" className="mb-1.5 block text-sm">{f.message[lang]}</Label>
            <Textarea id="op-message" name="message" rows={4} />
          </div>
          <div className="hidden" aria-hidden="true">
            <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="flex items-start gap-3 sm:col-span-2">
            <Checkbox id="op-consent" name="consent" className="mt-0.5" />
            <Label htmlFor="op-consent" className="text-sm leading-snug text-muted-foreground">{f.consent[lang]}</Label>
          </div>
          {errors.consent && <p className="-mt-2 text-sm text-destructive sm:col-span-2">{errors.consent}</p>}
          {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}
          <div className="pt-1 sm:col-span-2">
            <Button type="submit" size="lg" disabled={submitting} className="w-full rounded-full px-8 sm:w-auto">
              {submitting
                ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{M.operatorPage.submitting[lang]}</>)
                : M.operatorPage.submit[lang]}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">{M.operatorPage.successBody[lang]}</p>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({ label, name, type = "text", required, error }: {
  label: string; name: string; type?: string; required?: boolean; error?: string;
}) {
  return (
    <div>
      <Label htmlFor={name} className="mb-1.5 block text-sm">
        {label} {required && <span className="text-accent">*</span>}
      </Label>
      <Input id={name} name={name} type={type} aria-invalid={!!error} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
