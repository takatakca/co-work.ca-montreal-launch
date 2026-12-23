import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackEvent, analyticsEvents } from "@/lib/analytics";
import { supabase } from "@/integrations/supabase/client";
import { apiFetch, hasBackend } from "@/lib/api";
import { inquiryKindFromSearch, inquiryLabels, publicInquiryKinds, type PublicInquiryKind } from "@/lib/inquiry-kind";

import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";

const spanishOptions: Record<string,string> = {
 "Just me":"Solo yo","Day Pass":"Pase diario","Monthly Membership":"Membresía mensual","Dedicated Desk":"Escritorio dedicado","Private Office":"Oficina privada","Meeting Room":"Sala de reuniones","Virtual Office":"Oficina virtual","Event Space":"Espacio para eventos","Downtown":"Centro","Old Montreal":"Viejo Montreal","No preference":"Sin preferencia",
};
const spanishInquiry: Record<PublicInquiryKind,string> = {workspace:"Información sobre espacios",general:"Consulta general",privacy:"Privacidad y datos personales",accessibility:"Asistencia de accesibilidad"};

export function LeadForm() {
  const { lang } = useT();
  const es = usePreferredLocale(lang) === "es";
  const [submitted, setSubmitted] = useState(false);
  const [requestKind, setRequestKind] = useState<PublicInquiryKind>("workspace");
  useEffect(() => {
    if (typeof window !== "undefined") setRequestKind(inquiryKindFromSearch(window.location.search));
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Reuse the same idempotency key after a transient retry.
  const requestId = useRef<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const next: Record<string, string> = {};
    if (!fd.get("firstName")) next.firstName = es ? "Campo obligatorio" : lang === "fr" ? "Champ obligatoire" : "Required";
    if (!fd.get("lastName")) next.lastName = es ? "Campo obligatorio" : lang === "fr" ? "Champ obligatoire" : "Required";
    const email = String(fd.get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = es ? "Introduzca un correo electrónico válido" : lang === "fr" ? "Entrez un courriel valide" : "Enter a valid email";
    if (!fd.get("consent")) next.consent = es ? "Debe aceptar para continuar" : lang === "fr" ? "Consentement requis" : "Please accept to continue";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitError(null);

    // Honeypot — silently succeed for bots, never write to DB.
    if (String(fd.get("website") || "").trim() !== "") {
      setSubmitted(true);
      return;
    }

    const interest = String(fd.get("interest") || "");
    const teamSize = String(fd.get("teamSize") || "");
    const hood = String(fd.get("hood") || "");
    const sensitiveRequest = requestKind === "privacy" || requestKind === "accessibility";
    const rightsAction = String(fd.get("rightsAction") || "");
    if (requestKind === "privacy" && !["access","rectification","deletion","withdrawal"].includes(rightsAction)) {
      setErrors({rightsAction: es ? "Seleccione un derecho" : lang === "fr" ? "Sélectionnez un droit" : "Select a right"}); return;
    }
    const message = (requestKind === "privacy" ? `[privacy:${rightsAction}]\n` : "") + String(fd.get("message") || "");

    const trackSuccess = () => trackEvent(analyticsEvents.leadFormSubmit, {
      workspaceInterest: interest,
      teamSize,
      preferredNeighborhood: hood,
      mode: siteConfig.leadFormMode,
    });

    setSubmitting(true);
    const sourcePath = typeof window !== "undefined" ? window.location.pathname : null;
    // Sensitive rights requests must not fall back into an unverified legacy database.
    if (sensitiveRequest && !siteConfig.coworkTenantApiEnabled) {
      setSubmitError(es ? "El servicio seguro de solicitudes aún no está disponible." : lang === "fr"
        ? "Le service de demandes confidentielles n'est pas encore disponible."
        : "The secure request service is not available yet.");
      setSubmitting(false);
      return;
    }
    try {
      // Priority: backend API → managed database → external endpoint → demo.
      let handled = false;

      if (siteConfig.leadFormMode === "backend" && hasBackend()) {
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
              firstName: String(fd.get("firstName")),
              lastName: String(fd.get("lastName")),
              email,
              phone: String(fd.get("phone") || "") || null,
              company: String(fd.get("company") || "") || null,
              teamSize: teamSize || null,
              workspaceInterest: interest || null,
              preferredNeighborhood: hood || null,
              message: message || null,
              language: lang,
              sourcePage: sourcePath,
              ...(siteConfig.coworkTenantApiEnabled ? { requestKind, consent: true } : {}),
            }),
          },
        );
        handled = res.ok;
        // Never fall back to another project or a stale Supabase table after
        // an opted-in tenant API error; this can duplicate or misroute PII.
        if (siteConfig.coworkTenantApiEnabled && !res.ok) {
          throw new Error(res.error || "Unable to save your request");
        }
        if (!res.ok && res.status && res.status < 500) throw new Error(res.error);
      }

      if (!handled && siteConfig.legacyLeadsEnabled && !siteConfig.coworkTenantApiEnabled &&
        (siteConfig.leadFormMode === "backend" || siteConfig.leadFormMode === "supabase")) {
        const { error } = await supabase.from("workspace_leads").insert({
          first_name: String(fd.get("firstName")),
          last_name: String(fd.get("lastName")),
          email,
          phone: String(fd.get("phone") || "") || null,
          company: String(fd.get("company") || "") || null,
          team_size: teamSize || null,
          workspace_interest: interest || null,
          preferred_neighborhood: hood || null,
          message: String(fd.get("message") || "") || null,
          source_path: sourcePath,
          language: lang,
        });
        if (error) throw error;
        handled = true;
      } else if (siteConfig.leadFormMode === "external" && siteConfig.leadFormEndpoint) {
        const payload: Record<string, string> = {};
        fd.forEach((v, k) => { if (k !== "website") payload[k] = String(v); });
        const res = await fetch(siteConfig.leadFormEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        handled = true;
      }

      // "demo" mode or a missing external endpoint cannot persist any request.
      // Never tell a real customer that an unconfigured form was received.
      if (!handled) throw new Error(
        lang === "fr"
          ? "Le formulaire n'est pas encore connecté. Veuillez réessayer plus tard."
          : "This form is not connected yet. Please try again later."
      );

      setSubmitted(true);
      if (!sensitiveRequest) trackSuccess();
    } catch (err) {
      setSubmitError(es ? "No se pudo enviar la solicitud. Inténtelo más tarde." : err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="lead" className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-card border border-border p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl">{es ? "Contáctenos" : lang === "fr" ? "Nous joindre" : "Get in touch"}</h2>
            <p className="mt-3 text-muted-foreground">
              {es ? "Cuéntenos qué tipo de espacio necesita en Montreal." : lang === "fr"
                ? "Dites-nous quel type d'espace vous cherchez et notre équipe vous orientera vers la bonne option à Montréal."
                : "Tell us what kind of workspace you need and our team will help match you with the right Montreal option."}
            </p>
          </div>

          {siteConfig.leadFormMode === "demo" ? (
            <p role="status" className="mt-8 rounded-2xl border border-border bg-secondary p-6 text-sm text-muted-foreground">
              {es ? "Los formularios se habilitarán cuando el servicio seguro esté conectado. Por ahora no se pueden enviar solicitudes." : lang === "fr"
                ? "Les formulaires de contact seront activés une fois le service sécurisé connecté. Aucune demande ne peut être envoyée pour le moment."
                : "Contact forms will open after the secure service is connected. Requests cannot be submitted yet."}
            </p>
          ) : submitted ? (
            <div className="mt-8 rounded-2xl bg-secondary p-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-brand mx-auto" />
              <h3 className="mt-3 text-2xl">{es ? "Gracias, nos pondremos en contacto." : lang === "fr" ? "Merci — nous vous contacterons bientôt." : "Thanks — we'll be in touch."}</h3>
              <p className="mt-2 text-muted-foreground">
                {es ? "Su solicitud se ha guardado para que nuestro equipo la revise." : lang === "fr"
                  ? "Votre demande a été enregistrée. Notre équipe pourra la consulter."
                  : "Your request was saved for review by our team."}
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-8 grid sm:grid-cols-2 gap-4">
              <Field label={es ? "Nombre" : lang === "fr" ? "Prénom" : "First name"} name="firstName" error={errors.firstName} required />
              <Field label={es ? "Apellido" : lang === "fr" ? "Nom" : "Last name"} name="lastName" error={errors.lastName} required />
              <Field label={es ? "Correo electrónico profesional" : lang === "fr" ? "Courriel professionnel" : "Work email"} name="email" type="email" error={errors.email} required />
              <Field label={es ? "Teléfono" : lang === "fr" ? "Téléphone" : "Phone number"} name="phone" type="tel" />
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block text-sm">{es ? "Motivo de la consulta" : lang === "fr" ? "Objet de la demande" : "Reason for contacting us"}</Label>
                <Select value={requestKind} onValueChange={(kind) => setRequestKind(kind as PublicInquiryKind)}>
                  <SelectTrigger aria-label={es ? "Motivo de la consulta" : lang === "fr" ? "Objet de la demande" : "Inquiry type"}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {publicInquiryKinds.map((kind) => (
                      <SelectItem key={kind} value={kind}>{es ? spanishInquiry[kind] : inquiryLabels[kind][lang]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {(requestKind === "privacy" || requestKind === "accessibility") && !siteConfig.coworkTenantApiEnabled && (
                <p role="status" className="sm:col-span-2 text-sm text-muted-foreground">
                  {es ? "La tramitación segura estará disponible cuando se active el servicio." : lang === "fr"
                    ? "Le traitement sécurisé de cette catégorie de demande sera disponible après l'activation du service."
                    : "Secure handling for this request category will become available after the service is activated."}
                </p>
              )}
              {requestKind === "privacy" && (
                <div className="sm:col-span-2">
                  <Label htmlFor="rightsAction">{es?"Derecho solicitado":lang==="fr"?"Droit demandé":"Requested right"}</Label>
                  <select id="rightsAction" name="rightsAction" required className="mt-1 w-full rounded border bg-background p-2">
                    <option value="">{es?"Seleccionar":lang==="fr"?"Sélectionner":"Select"}</option>
                    <option value="access">{es?"Acceso":lang==="fr"?"Accès":"Access"}</option>
                    <option value="rectification">{es?"Rectificación":lang==="fr"?"Rectification":"Correction"}</option>
                    <option value="deletion">{es?"Supresión":lang==="fr"?"Suppression":"Deletion"}</option>
                    <option value="withdrawal">{es?"Retirar consentimiento":lang==="fr"?"Retrait du consentement":"Withdraw consent"}</option>
                  </select>
                  {errors.rightsAction && <p className="text-destructive text-sm">{errors.rightsAction}</p>}
                  <p className="mt-2 text-sm text-muted-foreground">{es?"No adjunte documentos de identidad. Verificaremos su identidad por un canal seguro.":lang==="fr"?"Ne transmettez pas de pièce d’identité. Votre identité sera vérifiée par un canal sécurisé.":"Do not submit identity documents. Your identity will be verified through a secure channel."}</p>
                </div>
              )}
              {requestKind === "workspace" && (
                <>
                  <Field label={es ? "Empresa" : lang === "fr" ? "Entreprise" : "Company name"} name="company" className="sm:col-span-2" />
              <div>
                <Label className="mb-1.5 block text-sm">{es ? "Tamaño del equipo" : lang === "fr" ? "Taille de l'équipe" : "Team size"}</Label>
                <Select name="teamSize"><SelectTrigger><SelectValue placeholder={es ? "Seleccionar" : lang === "fr" ? "Sélectionner" : "Select"} /></SelectTrigger>
                  <SelectContent>{["Just me","2-5","6-20","21-50","51-100","100+"].map(v => <SelectItem key={v} value={v}>{es ? (spanishOptions[v] ?? v) : v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-sm">{es ? "Tipo de espacio" : lang === "fr" ? "Type d'espace" : "Workspace interest"}</Label>
                <Select name="interest"><SelectTrigger><SelectValue placeholder={es ? "Seleccionar" : lang === "fr" ? "Sélectionner" : "Select"} /></SelectTrigger>
                  <SelectContent>{["Day Pass","Monthly Membership","Dedicated Desk","Private Office","Meeting Room","Virtual Office","Event Space"].map(v => <SelectItem key={v} value={v}>{es ? (spanishOptions[v] ?? v) : v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block text-sm">{es ? "Barrio preferido" : lang === "fr" ? "Quartier souhaité" : "Preferred neighborhood"}</Label>
                <Select name="hood"><SelectTrigger><SelectValue placeholder={es ? "Seleccionar" : lang === "fr" ? "Sélectionner" : "Select"} /></SelectTrigger>
                  <SelectContent>{["Downtown","Old Montreal","Place Ville-Marie","No preference"].map(v => <SelectItem key={v} value={v}>{es ? (spanishOptions[v] ?? v) : v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
                </>
              )}
              <div className="sm:col-span-2">
                <Label htmlFor="message" className="mb-1.5 block text-sm">{es ? "Mensaje" : lang === "fr" ? "Message" : "Message"}</Label>
                <Textarea id="message" name="message" rows={4} placeholder={es ? "Cuéntenos qué necesita…" : lang === "fr" ? "Parlez-nous de vos besoins…" : "Tell us about your workspace needs..."} />
              </div>
              {/* Honeypot — hidden from humans, bots fill it in */}
              <div className="hidden" aria-hidden="true">
                <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <div className="sm:col-span-2 flex items-start gap-3">
                <Checkbox id="consent" name="consent" />
                <Label htmlFor="consent" className="text-sm text-muted-foreground leading-snug">
                  {es ? "Autorizo el uso de mis datos únicamente para tramitar mi solicitud, no para publicidad." : lang === "fr"
                    ? "J'autorise l'utilisation des renseignements fournis uniquement pour traiter ma demande. Ceci n'est pas un consentement aux offres publicitaires."
                    : "I consent to using the information I submit to handle my inquiry. This is not consent to marketing messages."}
                </Label>
              </div>
              {errors.consent && <p className="sm:col-span-2 text-sm text-destructive -mt-2">{errors.consent}</p>}
              {submitError && <p className="sm:col-span-2 text-sm text-destructive">{submitError}</p>}
              <div className="sm:col-span-2 pt-2">
                <Button type="submit" size="lg" disabled={submitting} className="rounded-full bg-primary text-primary-foreground hover:opacity-90 w-full sm:w-auto px-8">
                  {submitting
                    ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />{es ? "Enviando…" : lang === "fr" ? "Envoi…" : "Sending…"}</>)
                    : (es ? "Enviar solicitud" : lang === "fr" ? "Envoyer ma demande" : "Submit inquiry")}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({
  label, name, type = "text", required, error, className,
}: { label: string; name: string; type?: string; required?: boolean; error?: string; className?: string }) {
  return (
    <div className={className}>
      <Label htmlFor={name} className="mb-1.5 block text-sm">
        {label} {required && <span className="text-accent">*</span>}
      </Label>
      <Input id={name} name={name} type={type} aria-invalid={!!error} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
