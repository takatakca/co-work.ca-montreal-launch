import { Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listingCopy } from "@/i18n/listings";
import type { Lang } from "@/i18n/translations";

export function ListingSkeletons({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-border bg-card">
          <Skeleton className="h-56 w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-10 flex-1 rounded-full" />
              <Skeleton className="h-10 flex-1 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListingEmpty({ lang, onReset }: { lang: Lang; onReset: () => void }) {
  const s = listingCopy[lang].states;
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Search className="h-5 w-5 text-muted-foreground" aria-hidden />
      </span>
      <h3 className="mt-4 font-display text-xl">{s.emptyTitle}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{s.emptyBody}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={onReset} variant="outline" className="rounded-full">{s.emptyCta}</Button>
        <Button asChild className="rounded-full bg-primary text-primary-foreground hover:opacity-90">
          <a href="#lead">{s.emptyContact}</a>
        </Button>
      </div>
    </div>
  );
}

export function ListingError({ lang }: { lang: Lang }) {
  const s = listingCopy[lang].states;
  return (
    <div role="alert" className="rounded-3xl border border-destructive/30 bg-destructive/5 p-10 text-center">
      <AlertCircle className="mx-auto h-6 w-6 text-destructive" aria-hidden />
      <h3 className="mt-3 font-display text-xl">{s.errorTitle}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{s.errorBody}</p>
      <Button asChild variant="outline" className="mt-5 rounded-full">
        <a href="#lead">{s.emptyContact}</a>
      </Button>
    </div>
  );
}
