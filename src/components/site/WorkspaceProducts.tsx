import { products } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export function WorkspaceProducts() {
  return (
    <section id="products" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl max-w-2xl">Coworking space at your fingertips</h2>
        <p className="mt-3 text-muted-foreground max-w-xl">Pick the plan that fits how you work today — and scale as you grow.</p>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <article
              key={p.id}
              className={`group relative rounded-2xl border p-6 flex flex-col transition-all hover:-translate-y-1 hover:shadow-xl ${
                p.highlight ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border"
              }`}
            >
              {p.label && (
                <span className={`text-[11px] font-semibold uppercase tracking-wider rounded-full px-2.5 py-1 self-start mb-3 ${
                  p.highlight ? "bg-accent text-accent-foreground" : "bg-accent/15 text-accent"
                }`}>{p.label}</span>
              )}
              {p.highlight && !p.label && (
                <span className="text-[11px] font-semibold uppercase tracking-wider rounded-full px-2.5 py-1 self-start mb-3 bg-accent text-accent-foreground">Popular</span>
              )}
              <h3 className="text-2xl font-display">{p.name}</h3>
              <p className={`mt-2 text-sm ${p.highlight ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{p.description}</p>
              <div className={`mt-5 text-lg font-semibold ${p.highlight ? "text-accent" : "text-brand"}`}>{p.price}</div>
              <ul className="mt-5 space-y-2.5 text-sm flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${p.highlight ? "text-accent" : "text-brand"}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className={`mt-6 rounded-full ${
                p.highlight ? "bg-accent text-accent-foreground hover:opacity-90" : "bg-primary text-primary-foreground hover:opacity-90"
              }`}>
                <a href="#lead">{p.cta}</a>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
