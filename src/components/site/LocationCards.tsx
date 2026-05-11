import { useState } from "react";
import { locations } from "@/data/locations";
import { Star, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LocationCards() {
  const [compare, setCompare] = useState<string[]>([]);

  const toggle = (id: string) =>
    setCompare((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id].slice(-3)));

  return (
    <section id="locations" className="py-16 sm:py-24 bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl">Explore coworking spaces in Montreal</h2>
            <p className="mt-3 text-muted-foreground">
              Compare flexible workspace options across central Montreal neighborhoods.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <a href="#map">View map</a>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((loc) => {
            const selected = compare.includes(loc.id);
            return (
              <article
                key={loc.id}
                className="group rounded-2xl bg-card border border-border overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    width={1024}
                    height={768}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {loc.badge && (
                    <span className="absolute top-3 left-3 rounded-full bg-accent text-accent-foreground text-xs font-semibold px-3 py-1">
                      {loc.badge}
                    </span>
                  )}
                  <span className="absolute top-3 right-3 rounded-full bg-background/95 backdrop-blur text-xs font-semibold px-2.5 py-1 inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-accent text-accent" /> {loc.rating}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-display">{loc.name}</h3>
                  <div className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {loc.neighborhood}
                  </div>
                  <dl className="mt-4 space-y-1.5 text-sm border-t border-border pt-3">
                    <div className="flex justify-between"><dt>Day Pass</dt><dd className="font-medium">{loc.dayPass}</dd></div>
                    <div className="flex justify-between"><dt>Coworking Membership</dt><dd className="font-medium">{loc.membership}</dd></div>
                    <div className="text-muted-foreground text-xs pt-1">{loc.extra}</div>
                  </dl>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {loc.amenities.map((a) => (
                      <li key={a} className="text-xs rounded-full bg-secondary text-secondary-foreground px-2.5 py-1">{a}</li>
                    ))}
                  </ul>
                  <div className="mt-5 flex gap-2">
                    <Button asChild className="flex-1 rounded-full bg-primary text-primary-foreground hover:opacity-90">
                      <a href="#lead">View details</a>
                    </Button>
                    <Button
                      onClick={() => toggle(loc.id)}
                      variant={selected ? "default" : "outline"}
                      className={`rounded-full ${selected ? "bg-accent text-accent-foreground hover:opacity-90" : ""}`}
                    >
                      {selected ? "Added" : "Compare"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Map placeholder */}
        <div id="map" className="mt-12 rounded-2xl border border-border bg-card p-6 grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-xl bg-[radial-gradient(circle_at_30%_30%,oklch(0.92_0.04_240)_0,oklch(0.96_0.01_80)_60%)] min-h-[280px] flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] [background-size:32px_32px]" />
            {locations.map((l, i) => (
              <span
                key={l.id}
                className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-lg ring-4 ring-background"
                style={{ left: `${30 + i * 20}%`, top: `${40 + (i % 2) * 18}%` }}
              >{i + 1}</span>
            ))}
          </div>
          <div className="space-y-3">
            {locations.map((l, i) => (
              <div key={l.id} className="rounded-xl border border-border p-3 text-sm flex items-start gap-3">
                <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <div>
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-muted-foreground">{l.neighborhood}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Compare sticky bar */}
      {compare.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 rounded-full bg-primary text-primary-foreground shadow-2xl px-4 py-2.5 flex items-center gap-3 max-w-[95vw]">
          <span className="text-sm font-medium">{compare.length} selected for comparison</span>
          <Button size="sm" className="rounded-full bg-accent text-accent-foreground hover:opacity-90 h-8">Compare now</Button>
          <button onClick={() => setCompare([])} aria-label="Clear" className="h-7 w-7 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
