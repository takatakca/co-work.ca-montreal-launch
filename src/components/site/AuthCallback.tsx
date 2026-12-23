import { useEffect, useState } from "react";
import { Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { spanishCallback } from "@/i18n/spanish-auth";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { supabase } from "@/integrations/supabase/client";
import { siteConfig } from "@/config/site";
import { dashboardPath, loginPath, safeRedirect } from "@/lib/auth";

export function AuthCallback({ lang }: { lang: Lang }) {
  const { t } = useT();
  const es = usePreferredLocale(lang) === "es";
  const copy = es ? spanishCallback : t.auth.callback;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Do not exchange tokens or revive an unapproved historical Auth provider.
    if (!siteConfig.authEnabled) {
      setError(es ? "El acceso TAKATAK aún no está habilitado para CO-WORK." : lang === "fr"
        ? "La connexion TAKATAK n’est pas encore activée pour CO-WORK."
        : "TAKATAK sign-in is not yet enabled for CO-WORK.");
      return;
    }
    let cancelled = false;
    (async () => {
      // Supabase-js parses the URL hash / query automatically on load.
      // Wait briefly then check session; retry once for slow parses.
      const attempt = async () => {
        const { data } = await supabase.auth.getSession();
        return data.session;
      };
      let session = await attempt();
      if (!session) {
        await new Promise((r) => setTimeout(r, 400));
        session = await attempt();
      }
      if (cancelled) return;
      if (!session) {
        setError(copy.errorBody);
        return;
      }
      // Determine post-login redirect: ?redirect=... (same-origin) or dashboard.
      const url = new URL(window.location.href);
      const redirect = safeRedirect(url.searchParams.get("redirect")) ?? dashboardPath(lang);
      window.location.replace(redirect);
    })().catch(() => {
      // Fail visibly if the identity provider is unavailable or a session
      // exchange fails. Do not leave users on a permanent loading screen.
      if (!cancelled) setError(copy.errorBody);
    });
    return () => { cancelled = true; };
  }, [lang, es, copy.errorBody]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        {error ? (
          <>
            <AlertTriangle className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl">{copy.errorTitle}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <Button asChild className="mt-6">
              <a href={loginPath(lang)}>{copy.retry}</a>
            </Button>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl">{copy.loading}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{copy.loadingSub}</p>
          </>
        )}
      </div>
    </div>
  );
}
