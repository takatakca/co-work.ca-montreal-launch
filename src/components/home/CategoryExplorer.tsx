import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { categories, categoryStatusClass, categoryStatusLabel, roadmapCategories } from "@/data/categories";
import { products } from "@/data/site-pages";
import { operatorPath } from "@/data/marketplace-routes";
import { siteConfig } from "@/config/site";

export function CategoryExplorer() {
  const { lang } = useT();

  const hrefFor = (productSlug?: string) => {
    if (!productSlug) return null;
    const product = products.find((p) => p.slug === productSlug);
    return product ? product.path[lang] : null;
  };

  return (
    <section id="categories" className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{M.categorySection.eyebrow[lang]}</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">{M.categorySection.title[lang]}</h2>
          <p className="mt-3 text-muted-foreground">{M.categorySection.sub[lang]}</p>
        </div>

        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const href = cat.status === "coming_soon" ? null : hrefFor(cat.product);
            const Wrapper = href ? Link : "div";
            return (
              <Wrapper
                key={cat.id}
                {...(href ? { to: href } : {})}
                className={`group relative flex w-[85vw] shrink-0 snap-start flex-col rounded-3xl border border-border bg-card p-6 transition-all duration-300 sm:w-auto ${
                  href ? "hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_28px_60px_-40px_rgba(15,25,55,0.55)]" : "opacity-95"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                    <cat.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium ${categoryStatusClass[cat.status]}`}>
                    {!siteConfig.inventoryVerified && cat.status !== "coming_soon"
                      ? (lang === "fr" ? "Exemple" : "Sample")
                      : categoryStatusLabel[cat.status][lang]}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold">{cat.name[lang]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cat.short[lang]}</p>

                <dl className="mt-4 space-y-1 text-xs">
                  <div className="flex gap-2">
                    <dt className="text-muted-foreground">{M.categorySection.bestFor[lang]}:</dt>
                    <dd className="min-w-0 font-medium">{cat.bestFor[lang]}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-muted-foreground">{M.featured.from[lang]}:</dt>
                    <dd className="min-w-0 font-medium tabular-nums">{cat.price[lang]}</dd>
                  </div>
                </dl>

                <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                  {href ? M.categorySection.explore[lang] : (lang === "fr" ? "À venir" : "Coming soon")}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </p>
              </Wrapper>
            );
          })}
        </div>

        <div className="mt-8 rounded-3xl border border-dashed border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">{M.categorySection.roadmapTitle[lang]}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {roadmapCategories.map((r) => (
              <li key={r.id} className="flex min-w-0 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <r.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{r.name[lang]}</p>
                  <p className="text-xs text-muted-foreground">{r.note[lang]}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link to={operatorPath(lang)} className="mt-4 inline-flex text-sm font-medium text-brand underline underline-offset-4">
            {M.operator.cta[lang]}
          </Link>
        </div>
      </div>
    </section>
  );
}
