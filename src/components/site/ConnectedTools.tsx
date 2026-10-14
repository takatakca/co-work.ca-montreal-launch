import { useEffect, useState } from "react";
import {
  Sparkles, Mic, LogIn, KeyRound, Inbox, ShieldCheck, Calendar, Mail, CalendarClock, CreditCard, Server,
} from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { connectedTools, statusClass, statusLabel, type FeatureStatus } from "@/lib/features";
import { fetchIntegrationStatus, hasBackend } from "@/lib/api";
import { siteConfig } from "@/config/site";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles, mic: Mic, "log-in": LogIn, "key-round": KeyRound, inbox: Inbox,
  shield: ShieldCheck, calendar: Calendar, mail: Mail, "calendar-clock": CalendarClock,
  "credit-card": CreditCard, server: Server,
};

const remoteToLocal: Record<string, FeatureStatus> = {
  active: "active",
  setup_required: "setup_required",
  disabled: "setup_required",
  coming_soon: "coming_soon",
};

// API integration keys -> card keys used on this page.
const remoteKeyToCard: Record<string, string> = {
  leadCapture: "leads",
  bookingRequests: "booking",
  emailNotifications: "emailNotifications",
  adminDashboard: "crm-admin",
  crm: "crm-admin",
};


/** Plugin-style status board. When the API is reachable it reports live statuses. */
export function ConnectedTools() {
  const { lang } = useT();
  const [overrides, setOverrides] = useState<Record<string, FeatureStatus>>({});
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!hasBackend()) return;
    let cancelled = false;
    fetchIntegrationStatus().then((res) => {
      if (cancelled || !res.ok) return;
      const next: Record<string, FeatureStatus> = {};
      for (const item of res.data.items) {
        const key = remoteKeyToCard[item.key] ?? item.key;
        const reported = remoteToLocal[item.status] ?? "setup_required";
        // Do not let an unrelated/legacy integration-status endpoint upgrade
        // this tenant's unavailable Auth, booking or lead workflows to ACTIVE.
        // Transactional booking has no approved service endpoint yet.
        const allowed =
          key === "booking" ? false :
          key === "leads" ? siteConfig.coworkTenantApiEnabled :
          key === "crm-admin" ? siteConfig.coworkTenantApiEnabled && siteConfig.authEnabled :
          key === "google" || key === "otp" ? siteConfig.authEnabled :
          true;
        next[key] = allowed ? reported : "setup_required";
      }
      setOverrides(next);
      setLive(true);
    });
    return () => { cancelled = true; };
  }, []);

  const tools = connectedTools();

  return (
    <section id="integrations" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl">
              {lang === "fr" ? "Outils connectés" : "Connected workspace tools"}
            </h2>
            <p className="mt-3 text-muted-foreground">
              {lang === "fr"
                ? "État transparent de chaque intégration. « Configuration requise » signifie que la fonction n'est pas encore branchée."
                : "Transparent status for every integration. “Setup required” means the feature is not connected yet."}
            </p>
          </div>
          <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground">
            {live
              ? (lang === "fr" ? "État en direct de l'API" : "Live status from API")
              : (lang === "fr" ? "État local (API non configurée)" : "Local status (API not configured)")}
          </span>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {tools.map((t) => {
            const Icon = icons[t.icon] ?? Sparkles;
            const status = overrides[t.key] ?? t.status;
            const dim = status !== "active" && status !== "request_based";
            return (
              <li
                key={t.key}
                className={`rounded-2xl border border-border bg-card p-4 ${dim ? "opacity-80" : ""}`}
              >
                <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-medium">{t.title[lang]}</h3>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">{t.description[lang]}</p>
                <span className={`mt-3 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusClass[status]}`}>
                  {statusLabel[status][lang]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
