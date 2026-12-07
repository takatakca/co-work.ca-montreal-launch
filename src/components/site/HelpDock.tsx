import { useState } from "react";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";

type Locale = "fr" | "en" | "es";
const copy = {
  fr: { help: "Aide", contact: "Nous contacter", privacy: "Confidentialité", close: "Fermer", notice: "Les réservations et inscriptions ne sont pas encore ouvertes." },
  en: { help: "Help", contact: "Contact us", privacy: "Privacy", close: "Close", notice: "Bookings and registrations are not open yet." },
  es: { help: "Ayuda", contact: "Contáctenos (EN)", privacy: "Privacidad (FR)", close: "Cerrar", notice: "Las reservas y los registros aún no están abiertos." },
};
export function HelpDock() {
  const preferred = usePreferredLocale("en");
  const [override,setOverride] = useState<Locale|null>(null);
  const locale = override ?? preferred;
  const [open, setOpen] = useState(false);
  const t = copy[locale];
  return (
    <aside lang={locale} aria-label={t.help} className="relative flex justify-end border-t border-border bg-background p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="flex max-w-full flex-col items-end gap-2">
        {open && <div id="cowork-help-panel" className="max-w-xs rounded-lg border border-border bg-background p-3 text-sm shadow-md">
          <div className="flex gap-2">{(["fr","en","es"] as const).map(l => <button key={l} type="button" aria-pressed={locale===l} onClick={()=>{setOverride(l);}} className="rounded border px-2 py-1">{l.toUpperCase()}</button>)}</div>
          <p className="my-2">{t.notice}</p>
          <a className="block underline" href={locale==="fr"?"/fr/contact":"/contact"}>{t.contact}</a>
          <a className="block underline" href={locale==="en"?"/privacy":"/fr/confidentialite"}>{t.privacy}</a>
        </div>}
        <button type="button" aria-expanded={open} aria-controls={open?"cowork-help-panel":undefined} onClick={()=>setOpen(v=>!v)} className="rounded-full bg-primary px-4 py-2 text-primary-foreground">{open?t.close:t.help}</button>
      </div>
    </aside>
  );
}
