import {
  Wifi, Users, Headphones, Sparkles, PhoneCall, Printer,
  CalendarDays, Sofa, Coffee, ShieldCheck, Bike, Mail,
  type LucideIcon,
} from "lucide-react";

export type Amenity = { label: string; icon: LucideIcon };

export const amenities: Amenity[] = [
  { label: "High-speed Wi-Fi", icon: Wifi },
  { label: "Meeting rooms", icon: Users },
  { label: "Onsite support", icon: Headphones },
  { label: "Cleaning services", icon: Sparkles },
  { label: "Phone booths", icon: PhoneCall },
  { label: "Business-class printers", icon: Printer },
  { label: "Community events", icon: CalendarDays },
  { label: "Lounges", icon: Sofa },
  { label: "Coffee and tea", icon: Coffee },
  { label: "Secure access", icon: ShieldCheck },
  { label: "Bike storage", icon: Bike },
  { label: "Mail handling", icon: Mail },
];

export const amenityDetails: { title: string; body: string }[] = [
  { title: "High-speed Wi-Fi", body: "Enterprise-grade fibre Wi-Fi across every floor, with secure guest networks for visiting clients and quick onboarding for your devices." },
  { title: "Meeting rooms", body: "Bookable rooms for two to twenty, equipped with displays, whiteboards, and video conferencing — credits included with most memberships." },
  { title: "Onsite support", body: "A friendly community team handles everything from package deliveries to room setup so you can stay focused on your work." },
  { title: "Cleaning services", body: "Common areas, kitchens, and meeting rooms are professionally cleaned daily, with extra attention to high-touch surfaces." },
  { title: "Common areas", body: "Bright lounges, kitchens, and breakout zones designed for casual meetings, deep focus, or a coffee between calls." },
  { title: "Phone booths", body: "Sound-treated solo booths and small huddle rooms for confidential calls, video interviews, and quick syncs." },
  { title: "Printing", body: "Secure cloud printing, scanning, and large-format options available across all Montreal locations." },
  { title: "Professional and social events", body: "Member-only mixers, lunch-and-learns, and partner workshops to help you grow your network in Montreal." },
];
