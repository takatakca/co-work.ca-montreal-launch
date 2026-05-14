import hero from "@/assets/hero-coworking.jpg";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, Calendar, Clock, Repeat } from "lucide-react";

const stats = [
  { icon: MapPin, label: "3 Montreal workspace options" },
  { icon: Calendar, label: "Day passes available" },
  { icon: Clock, label: "Meeting rooms by the hour" },
  { icon: Repeat, label: "Flexible monthly plans" },
];

export function Hero() {
  return (
    <section id="top" className="relative pt-12 sm:pt-16 lg:pt-24 pb-12 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Montreal · Quebec
          </span>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.02] font-medium">
            Coworking Space <br />
            <span className="italic text-brand">in Montreal</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
            Flexible workspaces for freelancers, founders, remote teams, and growing companies.
            Choose a day pass, monthly coworking membership, dedicated desk, meeting room, or private
            office in the heart of Montreal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
              <a href="#lead">Book a tour <ArrowRight className="h-4 w-4" /></a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <a href="#locations">View locations</a>
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-3 flex items-start gap-2">
                <s.icon className="h-4 w-4 text-brand mt-0.5" />
                <span className="text-xs leading-snug text-foreground/80">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden shadow-[0_30px_60px_-25px_rgba(20,30,60,0.35)]">
            <img
              src={hero}
              alt="Bright modern coworking lounge with plants and natural light in Montreal"
              width={1600}
              height={1024}
              fetchPriority="high"
              decoding="async"
              className="w-full h-[420px] sm:h-[520px] object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-background/90 backdrop-blur px-3 py-1 text-xs font-medium border border-border">⭐ 4.8 average rating</span>
              <span className="rounded-full bg-accent text-accent-foreground px-3 py-1 text-xs font-semibold">Downtown</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
