import { useRouterState } from "@tanstack/react-router";

/**
 * Fail-closed website view for releases lacking verified physical inventory.
 * This is NOT the finished public site: the complete routes remain compiled
 * and are only rendered after independent sign-off and a deliberate rebuild
 * with VITE_COWORK_INVENTORY_VERIFIED=true.
 *
 * No account creation, prices, location photographs or unverified availability
 * are rendered while the inventory gate is closed.
 */
export function LaunchGate() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fr = pathname === "/fr" || pathname.startsWith("/fr/");
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-background px-5 py-16 text-foreground">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">CO WORK.CA</p>
        <h1 className="mt-5 font-display text-4xl font-medium sm:text-5xl">
          {fr ? "Notre plateforme se prépare" : "Our platform is in preparation"}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
          {fr
            ? "Nous préparons une nouvelle expérience de coworking et de bureaux flexibles à Montréal. Les espaces, tarifs et disponibilités ne sont pas encore confirmés. Aucune réservation ni inscription n'est ouverte sur cet aperçu."
            : "We are preparing a new coworking and flexible-office experience for Montréal. Spaces, prices and availability have not yet been confirmed. Bookings and account registration are not open on this preview."}
        </p>
        <p className="mt-6 text-xs text-muted-foreground">
          {fr ? "Aperçu technique — aucune offre commerciale publiée." : "Technical preview — no commercial offers published."}
        </p>
        <nav className="mt-8 flex items-center justify-center gap-4 text-sm" aria-label={fr ? "Langues" : "Languages"}>
          <a href="/" className={!fr ? "font-bold underline" : "underline"} lang="en">English</a>
          <span aria-hidden="true">/</span>
          <a href="/fr/espace-coworking/montreal-qc" className={fr ? "font-bold underline" : "underline"} lang="fr">Français</a>
        </nav>
      </div>
    </main>
  );
}
