const items = [
  { quote: "The flexibility to scale our team without renegotiating a lease has been a game-changer for our startup.", name: "Amélie Tremblay", role: "Founder, Northstar Studio" },
  { quote: "I host clients in the lounge every week — it always feels professional, calm, and uniquely Montreal.", name: "David Okafor", role: "Independent Consultant" },
  { quote: "Fast Wi-Fi, quiet phone booths, and a community team that actually knows my name. I get more done here.", name: "Priya Shankar", role: "Senior Engineer, Remote" },
  { quote: "We moved from a traditional office and cut our overhead in half while improving how the team collaborates.", name: "Marc Lemieux", role: "COO, Atlas Logistics" },
];

const tints = ["bg-secondary", "bg-[oklch(0.93_0.05_240)]", "bg-[oklch(0.94_0.06_90)]", "bg-[oklch(0.93_0.05_140)]"];

export function Testimonials() {
  return (
    <section id="who" className="py-16 sm:py-24 bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl max-w-2xl">What members say</h2>
        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((t, i) => (
            <figure key={t.name} className={`rounded-2xl p-6 ${tints[i % tints.length]}`}>
              <blockquote className="text-base leading-relaxed">"{t.quote}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
