import { Link } from "@tanstack/react-router";
import { Star, MapPin, Check, ArrowRight, CircleDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { amenityIcons, amenityLabel } from "@/data/amenities";
import { availabilityLabels, locationBadgeLabels, type Location } from "@/data/locations";
import { listingCopy } from "@/i18n/listings";
import type { Lang } from "@/i18n/translations";

type Props = {
  location: Location;
  lang: Lang;
  selected: boolean;
  onToggleCompare: (id: string) => void;
  eager?: boolean;
};

export function LocationCard({ location, lang, selected, onToggleCompare, eager }: Props) {
  const c = listingCopy[lang].card;
  const visibleAmenities = location.amenities.slice(0, 4);
  const remaining = location.amenities.length - visibleAmenities.length;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        selected ? "border-brand ring-2 ring-brand/30" : "border-border"
      }`}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={location.images.cover}
          alt={`${location.name[lang]} — ${location.neighborhood[lang]}`}
          width={1024}
          height={768}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" aria-hidden />

        <ul className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {location.badges.map((b) => (
            <li
              key={b}
              className="rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-accent-foreground shadow-sm"
            >
              {locationBadgeLabels[b][lang]}
            </li>
          ))}
        </ul>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-xs font-semibold backdrop-blur">
          <Star className="h-3 w-3 fill-accent text-accent" aria-hidden /> {location.rating.toFixed(1)}
          <span className="font-normal text-muted-foreground">· {c.reviews(location.reviewCount)}</span>
        </span>

        <label
          className={`absolute bottom-3 right-3 inline-flex cursor-pointer select-none items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors ${
            selected ? "bg-brand text-white" : "bg-background/95 text-foreground backdrop-blur hover:bg-background"
          }`}
        >
          <input
            type="checkbox"
            className="sr-only"
            checked={selected}
            onChange={() => onToggleCompare(location.id)}
          />
          {selected ? <Check className="h-3.5 w-3.5" aria-hidden /> : <CircleDot className="h-3.5 w-3.5" aria-hidden />}
          {selected ? c.comparing : c.compare}
        </label>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-snug">{location.name[lang]}</h3>
        <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> {location.neighborhood[lang]}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{location.shortDescription[lang]}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">{c.dayPass}</dt>
            <dd className="font-semibold">{location.prices.dayPass[lang]}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{c.membership}</dt>
            <dd className="font-semibold">{location.prices.membership[lang]}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{c.dedicatedDesk}</dt>
            <dd className="font-medium text-muted-foreground">{location.prices.dedicatedDesk[lang]}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{c.privateOffice}</dt>
            <dd className="font-medium text-muted-foreground">{location.prices.privateOffice[lang]}</dd>
          </div>
        </dl>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {visibleAmenities.map((a) => {
            const Icon = amenityIcons[a];
            return (
              <li
                key={a}
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
              >
                <Icon className="h-3 w-3" aria-hidden /> {amenityLabel(a, lang)}
              </li>
            );
          })}
          {remaining > 0 && (
            <li className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground">
              {c.moreAmenities(remaining)}
            </li>
          )}
        </ul>

        <ul className="mt-4 space-y-1">
          {location.availability.map((a) => (
            <li key={a} className="inline-flex items-center gap-1.5 text-xs text-brand">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
              {availabilityLabels[a][lang]}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row">
          <Button asChild className="flex-1 rounded-full bg-primary text-primary-foreground hover:opacity-90">
            <Link to={location.path[lang]}>
              {c.viewDetails} <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1 rounded-full">
            <a href="#lead">{c.requestPricing}</a>
          </Button>
        </div>
      </div>
    </article>
  );
}
