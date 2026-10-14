import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { amenityLabel } from "@/data/amenities";
import type { Location } from "@/data/locations";
import { listingCopy } from "@/i18n/listings";
import type { Lang } from "@/i18n/translations";
import { siteConfig } from "@/config/site";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Location[];
  lang: Lang;
  onRemove: (id: string) => void;
};

export function CompareDialog({ open, onOpenChange, items, lang, onRemove }: Props) {
  const c = listingCopy[lang].compare;

  const rows: { label: string; render: (l: Location) => React.ReactNode }[] = [
    { label: c.rows.neighborhood, render: (l) => l.neighborhood[lang] },
    { label: c.rows.dayPass, render: (l) => l.prices.dayPass[lang] },
    { label: c.rows.membership, render: (l) => l.prices.membership[lang] },
    { label: c.rows.dedicatedDesk, render: (l) => l.prices.dedicatedDesk[lang] },
    { label: c.rows.privateOffice, render: (l) => l.prices.privateOffice[lang] },
    { label: c.rows.capacity, render: (l) => `${l.maxTeamSize}` },
    { label: c.rows.transit, render: (l) => l.transit[lang] },
    { label: c.rows.hours, render: (l) => l.hours[lang] },
    { label: c.rows.bestFor, render: (l) => l.bestFor[lang] },
    {
      label: c.rows.amenities,
      render: (l) => (
        <ul className="flex flex-wrap gap-1.5">
          {l.amenities.map((a) => (
            <li key={a} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              {amenityLabel(a, lang)}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-5xl overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{c.title}</DialogTitle>
          <DialogDescription>{c.subtitle}</DialogDescription>
        </DialogHeader>

        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{c.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-32 bg-background p-2 text-left align-bottom" />
                  {items.map((l) => (
                    <th key={l.id} scope="col" className="p-2 align-bottom text-left">
                      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
                        <img
                          src={l.images.cover}
                          alt=""
                          width={1024}
                          height={768}
                          loading="lazy"
                          className="h-24 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => onRemove(l.id)}
                          aria-label={`${c.remove} — ${l.name[lang]}`}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-background/95 backdrop-blur transition-colors hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <p className="p-3 font-display text-sm leading-snug">{l.name[lang]}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.label} className={i % 2 ? "bg-surface" : undefined}>
                    <th scope="row" className="sticky left-0 z-10 bg-inherit p-3 text-left align-top text-xs font-semibold text-muted-foreground">
                      {row.label}
                    </th>
                    {items.map((l) => (
                      <td key={l.id} className="p-3 align-top leading-relaxed">{row.render(l)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pt-2">
          {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" ? (
            <Button asChild className="w-full rounded-full bg-primary text-primary-foreground hover:opacity-90">
              <a href="#lead" onClick={() => onOpenChange(false)}>{c.requestAll}</a>
            </Button>
          ) : (
            <p role="status" className="rounded-2xl bg-secondary p-3 text-sm text-muted-foreground">
              {lang === "fr" ? "Comparaison illustrative. Les demandes seront ouvertes après vérification." : "Illustrative comparison. Inquiries will open after verification."}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
