export type Product = {
  id: string;
  label?: string;
  name: string;
  description: string;
  price: string;
  features: string[];
  cta: string;
  highlight?: boolean;
};

export const products: Product[] = [
  {
    id: "daypass",
    label: "For new members",
    name: "Day Pass",
    description: "Try a workspace for the day and get a productive desk when you need it.",
    price: "Starting at C$54/day",
    features: ["For individuals and small teams", "Book by the day", "Pay as you go"],
    cta: "Learn more",
  },
  {
    id: "monthly",
    name: "Monthly Membership",
    description: "Access coworking spaces in Montreal with flexible monthly options.",
    price: "Starting at C$408/mo",
    features: ["Good for individuals and small teams", "Meeting room credits", "Monthly or annual options"],
    cta: "Learn more",
    highlight: true,
  },
  {
    id: "desk",
    name: "Dedicated Desk",
    description: "Your own desk in a shared professional workspace.",
    price: "Price on request",
    features: ["For individuals", "Consistent workspace", "Meeting room access"],
    cta: "Inquire for pricing",
  },
  {
    id: "office",
    name: "Private Office",
    description: "Move-in ready private offices for teams that need focus and flexibility.",
    price: "Inquire for pricing",
    features: ["For teams of 1–100+", "Mail and package handling", "Flexible terms"],
    cta: "Inquire now",
  },
];
