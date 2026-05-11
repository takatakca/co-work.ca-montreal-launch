import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function Filters() {
  return (
    <section className="pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 shadow-sm">
          <Select>
            <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Space type" /></SelectTrigger>
            <SelectContent>
              {["Day Pass", "Coworking Membership", "Dedicated Desk", "Private Office", "Meeting Room"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Amenities" /></SelectTrigger>
            <SelectContent>
              {["Bike storage", "Dog-friendly", "Espresso bar", "Parking", "Showers", "Outdoor space", "Wellness room"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Neighborhood" /></SelectTrigger>
            <SelectContent>
              {["Downtown", "Old Montreal", "Ville-Marie"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="lg:col-span-2 flex gap-3">
            <input
              type="text"
              placeholder="Montreal, QC"
              aria-label="Location"
              className="h-12 flex-1 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button className="h-12 rounded-xl bg-primary text-primary-foreground hover:opacity-90 gap-2 px-5">
              <Search className="h-4 w-4" /> Search spaces
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
