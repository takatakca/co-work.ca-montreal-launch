import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  type ErrorComponentProps,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { siteConfig } from "@/config/site";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Draft inventory must never be indexed until owner signs off the
      // actual venues, photos, facilities, prices and availability.
      ...(!siteConfig.inventoryVerified
        ? [{ name: "robots", content: "noindex, nofollow, noarchive" }]
        : []),
      { title: "CO WORK.CA — Coworking & flexible offices in Montreal" },
      { name: "description", content: siteConfig.inventoryVerified
        ? "CO WORK.CA offers flexible coworking, private offices, dedicated desks, and meeting rooms in central Montreal."
        : "CO WORK.CA is preparing a coworking and flexible-office platform in Montréal. No venues, prices or bookings are confirmed." },
      { name: "author", content: "CO WORK.CA" },
      { property: "og:site_name", content: "CO WORK.CA" },
      { property: "og:title", content: "CO WORK.CA — Coworking & flexible offices in Montreal" },
      { property: "og:description", content: "Flexible coworking, private offices, and meeting rooms across central Montreal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "CO WORK.CA — Coworking & flexible offices in Montreal" },
      { name: "twitter:description", content: "Flexible coworking, private offices, and meeting rooms across central Montreal." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <nav aria-label="Confidentialité / Privacy" className="flex flex-wrap justify-center gap-4 border-t border-border p-3 text-xs">
          <a className="underline" href="/fr/confidentialite" lang="fr">Politique de confidentialité</a>
          <a className="underline" href="/privacy" lang="en">Privacy policy</a>
        </nav>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {!siteConfig.inventoryVerified && (
          <div role="status" className="border-b border-border bg-muted px-4 py-2 text-center text-xs font-medium text-foreground sm:text-sm">
            <span lang="en">Illustrative preview — sample workspace listings, photos, prices and availability are not verified. No bookings or registrations are being accepted.</span>
            <span className="mx-2" aria-hidden="true">/</span>
            <span lang="fr">Aperçu indicatif — annonces, photos, tarifs et disponibilités présentés à titre d’exemple et non vérifiés. Aucune réservation ni inscription acceptée.</span>
          </div>
        )}
        <Outlet />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
