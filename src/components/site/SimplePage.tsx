import type { ReactNode } from "react";

/** Minimal content page (about / privacy / terms / accessibility / contact). */
export function SimplePage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {eyebrow && (
          <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-5 font-display text-4xl sm:text-5xl leading-tight font-medium">{title}</h1>
        {intro && <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{intro}</p>}
        <div className="mt-10 prose prose-neutral max-w-none text-foreground/85 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-display [&_p]:mt-4 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1.5 [&_a]:text-brand [&_a]:underline">
          {children}
        </div>
      </div>
    </section>
  );
}
