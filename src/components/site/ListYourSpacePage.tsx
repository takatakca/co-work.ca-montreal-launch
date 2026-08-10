import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { OperatorForm } from "@/components/site/OperatorForm";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { useT } from "@/i18n/LanguageProvider";
import { useEffect } from "react";
import type { Lang } from "@/i18n/translations";
import { Building2, LineChart, Inbox, Sparkles, CalendarClock, CreditCard } from "lucide-react";

const cardIcons = [Building2, Inbox, LineChart, Sparkles, CalendarClock, CreditCard];

export function ListYourSpacePage({ lang }: { lang: Lang }) {
  const { setLang } = useT();
  useEffect(() => { setLang(lang); }, [lang, setLang]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <section className="border-b border-border bg-primary text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary-foreground/70">
              {M.operator.eyebrow[lang]}
            </p>
            <h1 className="mt-4 max-w-3xl text-3xl sm:text-5xl">{M.operatorPage.title[lang]}</h1>
            <p className="mt-4 max-w-2xl text-primary-foreground/80">{M.operatorPage.sub[lang]}</p>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_minmax(0,520px)] lg:px-8">
            <div>
              <h2 className="text-2xl sm:text-3xl">{M.operator.title[lang]}</h2>
              <p className="mt-4 max-w-xl text-muted-foreground">{M.operator.body[lang]}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {M.operator.cards[lang].map((card, i) => {
                  const Icon = cardIcons[i] ?? Building2;
                  return (
                    <div key={card.title} className="rounded-2xl border border-border bg-card p-4">
                      <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
                      <p className="mt-3 font-medium">{card.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{card.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <OperatorForm lang={lang} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
