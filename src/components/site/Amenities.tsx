import { amenities, amenityDetails } from "@/data/amenities";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Amenities() {
  return (
    <section className="py-16 sm:py-24 bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl max-w-2xl">Included amenities</h2>
        <p className="mt-3 text-muted-foreground max-w-xl">Everything you need to do your best work — included with every membership.</p>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {amenities.map((a) => (
            <div key={a.label} className="rounded-2xl border border-border bg-card p-4 flex items-center gap-3 transition-colors hover:bg-secondary">
              <span className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                <a.icon className="h-5 w-5 text-primary" />
              </span>
              <span className="text-sm font-medium">{a.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Button variant="outline" className="rounded-full">View all amenities</Button>
        </div>

        <div className="mt-16 grid lg:grid-cols-2 gap-10">
          <div>
            <h3 className="text-2xl sm:text-3xl">Amenities, in detail</h3>
            <p className="mt-3 text-muted-foreground">Get to know exactly what's included before you visit.</p>
          </div>
          <Accordion type="single" collapsible className="rounded-2xl bg-card border border-border px-4">
            {amenityDetails.map((d) => (
              <AccordionItem key={d.title} value={d.title}>
                <AccordionTrigger className="text-left">{d.title}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{d.body}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
