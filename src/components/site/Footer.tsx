import { Linkedin, Instagram, Twitter, Facebook } from "lucide-react";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";
import { products, locations, staticPage } from "@/data/site-pages";

const socials = [
  { Icon: Linkedin, label: "LinkedIn" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Facebook, label: "Facebook" },
];

export function Footer() {
  const { lang } = useT();
  const es = usePreferredLocale(lang) === "es";

  const tagline = es ? "Explora oficinas y salas de reuniones en Montreal." : lang === "fr"
    ? "Découvrez des options de bureaux, salles de réunion et espaces de travail flexibles à Montréal."
    : "Explore workspace and meeting-room options in Montréal.";

  const labels = es ? {company:"Empresa",workspace:"Espacios",locations:"Ubicaciones",support:"Asistencia",made:"Hecho en Montreal",rights:"Todos los derechos reservados."} : lang === "fr"
    ? { company: "Entreprise", workspace: "Espaces", locations: "Emplacements", support: "Soutien", made: "Conçu à Montréal · Tiré à quatre épingles", rights: "Tous droits réservés." }
    : { company: "Company", workspace: "Workspace", locations: "Locations", support: "Support", made: "Made in Montreal · Tiré à quatre épingles", rights: "All rights reserved." };

  const pickProduct = (slug: string) => products.find((p) => p.slug === slug);
  const dayPass = pickProduct("day-pass")!;
  const office = pickProduct("private-office")!;
  const meeting = pickProduct("meeting-rooms")!;
  const virtual = pickProduct("virtual-office")!;
  const memberships = pickProduct("memberships")!;

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="font-display text-2xl font-semibold">CO WORK<span className="text-accent">.CA</span></div>
          <p className="mt-4 text-sm text-primary-foreground/75 max-w-sm leading-relaxed">{tagline}</p>
          <div className="mt-6 flex gap-3">
            {socials.map(({ Icon, label }) => (
              <span
                key={label}
                aria-label={`CO WORK.CA on ${label} (coming soon)`}
                title={lang === "fr" ? "Bientôt disponible" : "Coming soon"}
                className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center opacity-60"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
          <FooterCol title={labels.company} items={[
            { label: es ? "Acerca de" : lang === "fr" ? "À propos" : "About", to: staticPage("about").path[lang] },
            { label: "Contact", to: staticPage("contact").path[lang] },
          ]} />
          <FooterCol title={labels.workspace} items={[
            { label: dayPass.name[lang], to: dayPass.path[lang] },
            { label: memberships.name[lang], to: memberships.path[lang] },
            { label: office.name[lang], to: office.path[lang] },
            { label: meeting.name[lang], to: meeting.path[lang] },
            { label: virtual.name[lang], to: virtual.path[lang] },
          ]} />
          <FooterCol title={labels.locations} items={locations.map((l) => ({
            label: l.name[lang], to: l.path[lang],
          }))} />
          <FooterCol title={labels.support} items={[
            { label: es ? "Condiciones" : lang === "fr" ? "Conditions" : "Terms", to: staticPage("terms").path[lang] },
            { label: es ? "Privacidad (FR/EN)" : lang === "fr" ? "Confidentialité" : "Privacy", to: staticPage("privacy").path[lang] },
            { label: es ? "Accesibilidad" : lang === "fr" ? "Accessibilité" : "Accessibility", to: staticPage("accessibility").path[lang] },
            { label: es ? "Iniciar sesión" : lang === "fr" ? "Connexion" : "Log in", to: staticPage("login").path[lang] },
          ]} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 text-xs text-primary-foreground/60 flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} CO WORK.CA. {labels.rights}</span>
          <span>{labels.made}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: { label: string; to: string }[] }) {
  return (
    <div>
      <h4 className="font-semibold text-sm mb-4 font-sans">{title}</h4>
      <ul className="space-y-2.5 text-sm text-primary-foreground/75">
        {items.map((i) => (
          <li key={i.to}>
            <a href={i.to} className="hover:text-primary-foreground transition-colors">{i.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
