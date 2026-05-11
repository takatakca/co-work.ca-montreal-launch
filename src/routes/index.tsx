import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Filters } from "@/components/site/Filters";
import { LocationCards } from "@/components/site/LocationCards";
import { LeadForm } from "@/components/site/LeadForm";
import { Amenities } from "@/components/site/Amenities";
import { WorkspaceProducts } from "@/components/site/WorkspaceProducts";
import { Testimonials } from "@/components/site/Testimonials";
import { LocalContent } from "@/components/site/LocalContent";
import { FAQ } from "@/components/site/FAQ";
import { Footer } from "@/components/site/Footer";

const title = "Coworking Space in Montreal | CO WORK.CA";
const description = "Flexible coworking spaces, private offices, meeting rooms, and day passes in Montreal. Find a workspace built for freelancers, startups, and growing teams.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <Filters />
        <LocationCards />
        <WorkspaceProducts />
        <Amenities />
        <LeadForm />
        <Testimonials />
        <LocalContent />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
