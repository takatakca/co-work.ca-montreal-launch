import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackEvent, analyticsEvents } from "@/lib/analytics";

export function LeadForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const next: Record<string, string> = {};
    if (!fd.get("firstName")) next.firstName = "Required";
    if (!fd.get("lastName")) next.lastName = "Required";
    const email = String(fd.get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email";
    if (!fd.get("consent")) next.consent = "Please accept to continue";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitError(null);

    const trackSuccess = () => trackEvent(analyticsEvents.leadFormSubmit, {
      workspaceInterest: String(fd.get("interest") || ""),
      teamSize: String(fd.get("teamSize") || ""),
      preferredNeighborhood: String(fd.get("hood") || ""),
      mode: siteConfig.leadFormMode,
    });

    if (siteConfig.leadFormMode === "external" && siteConfig.leadFormEndpoint) {
      setSubmitting(true);
      try {
        const payload: Record<string, string> = {};
        fd.forEach((v, k) => { payload[k] = String(v); });
        const res = await fetch(siteConfig.leadFormEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setSubmitted(true);
        trackSuccess();
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitted(true);
    trackSuccess();
  };

  return (
    <section id="lead" className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-card border border-border p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl">Get in touch</h2>
            <p className="mt-3 text-muted-foreground">
              Tell us what kind of workspace you need and our team will help match you with the right Montreal option.
            </p>
          </div>

          {submitted ? (
            <div className="mt-8 rounded-2xl bg-secondary p-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-brand mx-auto" />
              <h3 className="mt-3 text-2xl">Thanks — we'll be in touch.</h3>
              <p className="mt-2 text-muted-foreground">A member of our Montreal team will reach out within one business day with workspace options that match your needs.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-8 grid sm:grid-cols-2 gap-4">
              <Field label="First name" name="firstName" error={errors.firstName} required />
              <Field label="Last name" name="lastName" error={errors.lastName} required />
              <Field label="Work email" name="email" type="email" error={errors.email} required />
              <Field label="Phone number" name="phone" type="tel" />
              <Field label="Company name" name="company" className="sm:col-span-2" />
              <div>
                <Label className="mb-1.5 block text-sm">Team size</Label>
                <Select name="teamSize"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{["Just me","2-5","6-20","21-50","51-100","100+"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-sm">Workspace interest</Label>
                <Select name="interest"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{["Day Pass","Monthly Membership","Dedicated Desk","Private Office","Meeting Room"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block text-sm">Preferred neighborhood</Label>
                <Select name="hood"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{["Downtown","Old Montreal","Ville-Marie","No preference"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="message" className="mb-1.5 block text-sm">Message</Label>
                <Textarea id="message" name="message" rows={4} placeholder="Tell us about your workspace needs..." />
              </div>
              <div className="sm:col-span-2 flex items-start gap-3">
                <Checkbox id="consent" name="consent" />
                <Label htmlFor="consent" className="text-sm text-muted-foreground leading-snug">
                  I agree to receive follow-up communications from CO WORK.CA about workspace options and offers.
                </Label>
              </div>
              {errors.consent && <p className="sm:col-span-2 text-sm text-destructive -mt-2">{errors.consent}</p>}
              {submitError && <p className="sm:col-span-2 text-sm text-destructive">{submitError}</p>}
              <div className="sm:col-span-2 pt-2">
                <Button type="submit" size="lg" disabled={submitting} className="rounded-full bg-primary text-primary-foreground hover:opacity-90 w-full sm:w-auto px-8">
                  {submitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</>) : "Request workspace options"}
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
