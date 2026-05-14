import { Linkedin, Instagram, Twitter, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const cols = [
  { title: "Company", links: ["About", "Careers", "Contact"] },
  { title: "Workspace", links: ["Coworking", "Private Offices", "Meeting Rooms", "Virtual Office"] },
  { title: "Locations", links: ["Montreal", "Toronto", "Vancouver", "Calgary"] },
  { title: "Support", links: ["Help Center", "Terms", "Privacy"] },
];

const socials = [
  { Icon: Linkedin, label: "LinkedIn" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Facebook, label: "Facebook" },
];

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="font-display text-2xl font-semibold">CO WORK<span className="text-accent">.CA</span></div>
          <p className="mt-4 text-sm text-primary-foreground/75 max-w-sm leading-relaxed">
            Premium flexible workspaces, private offices, and meeting rooms across Canada — built for freelancers, founders, and growing teams.
          </p>
          <form className="mt-6 flex gap-2 max-w-sm" onSubmit={(e) => e.preventDefault()} aria-label="Newsletter signup">
            <label htmlFor="footer-newsletter" className="sr-only">Email address</label>
            <Input id="footer-newsletter" type="email" placeholder="you@company.com" className="bg-white/10 border-white/15 placeholder:text-primary-foreground/50 text-primary-foreground" />
            <Button type="submit" className="bg-accent text-accent-foreground hover:opacity-90 rounded-md">Subscribe</Button>
          </form>
          <div className="mt-6 flex gap-3">
            {socials.map(({ Icon, label }) => (
              <a key={label} href="#" aria-label={`CO WORK.CA on ${label}`} className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-semibold text-sm mb-4 font-sans">{c.title}</h4>
              <ul className="space-y-2.5 text-sm text-primary-foreground/75">
                {c.links.map((l) => (
                  <li key={l}><a href="#" className="hover:text-primary-foreground transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 text-xs text-primary-foreground/60 flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} CO WORK.CA. All rights reserved.</span>
          <span>Made in Montreal · Tiré à quatre épingles</span>
        </div>
      </div>
    </footer>
  );
}
