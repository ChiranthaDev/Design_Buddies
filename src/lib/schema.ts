import { categories, swatches } from "@/data/catalog";
import { serviceLabels } from "@/data/labels";

/** Describes the admin forms, and checks what they send. */
export type Option = { value: string; label: string };

export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "list" | "image" | "images" | "url";
  required?: boolean;
  hint?: string;
  options?: Option[];
  /** Starts a new titled group in the form. */
  group?: string;
};

export type CollectionName = "designs" | "projects" | "services" | "team" | "faqs";

const plain = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }));
const serviceOptions = Object.entries(serviceLabels).map(([value, label]) => ({ value, label }));

export const collections: Record<
  CollectionName,
  { title: string; singular: string; nameKey: string; fixed?: boolean; fields: Field[] }
> = {
  designs: {
    title: "Designs",
    singular: "design",
    nameKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      {
        key: "category",
        label: "Collection",
        type: "select",
        required: true,
        options: categories.map((c) => ({ value: c.slug, label: c.label })),
      },
      { key: "priceFrom", label: "Starting price (LKR)", type: "number", required: true },
      { key: "images", label: "Photos", type: "images", required: true, hint: "The first photo is the cover." },
      { key: "style", label: "Style", type: "text", required: true, hint: "e.g. Modern, Minimal, Luxury, Classic" },
      { key: "layout", label: "Layout or type", type: "text", required: true, hint: "e.g. L-shaped, Island, Sliding" },
      { key: "colour", label: "Colour", type: "select", required: true, options: plain(Object.keys(swatches)) },
      { key: "summary", label: "Short summary", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "project", label: "Built in this project", type: "select", hint: "Optional" },
    ],
  },
  projects: {
    title: "Projects",
    singular: "project",
    nameKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      {
        key: "group",
        label: "Type",
        type: "select",
        required: true,
        options: plain(["Kitchens", "Living spaces", "Bedrooms & wardrobes", "Doors & windows"]),
      },
      { key: "service", label: "Service", type: "select", required: true, options: serviceOptions },
      { key: "scope", label: "Scope", type: "text", required: true, hint: "e.g. Kitchen · Lighting" },
      { key: "summary", label: "Short summary", type: "text", required: true },
      { key: "images", label: "Photos", type: "images", required: true, hint: "The first photo is the cover." },
      { key: "beforeImage", label: "Before photo", type: "image" },
      { key: "area", label: "Area", type: "text", hint: "e.g. Nugegoda", group: "Details" },
      { key: "year", label: "Completed", type: "text", hint: "e.g. 2026" },
      { key: "duration", label: "Duration", type: "text", hint: "e.g. 5 weeks" },
      { key: "brief", label: "The brief", type: "textarea", group: "Story" },
      { key: "approach", label: "Our approach", type: "textarea" },
      { key: "result", label: "The result", type: "textarea" },
      { key: "quote", label: "Client's words", type: "textarea", hint: "Only with their permission." },
      { key: "client", label: "Client name", type: "text" },
    ],
  },
  services: {
    title: "Services",
    singular: "service",
    nameKey: "name",
    fixed: true,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short", label: "Short text (home page)", type: "text", required: true },
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "text", label: "Text", type: "textarea", required: true },
      { key: "included", label: "What's included", type: "list", hint: "One per line." },
      { key: "timeline", label: "Typical timeline", type: "text", hint: "e.g. 4–6 weeks" },
      { key: "priceFrom", label: "Starting price (LKR)", type: "number" },
      { key: "cardImage", label: "Photo (home page)", type: "image", required: true },
      { key: "image", label: "Photo (services page)", type: "image", required: true },
      { key: "badge", label: "Label on the photos", type: "text", hint: "e.g. Design concept, for artwork that is not a finished project." },
    ],
  },
  team: {
    title: "Team",
    singular: "team member",
    nameKey: "role",
    fields: [
      { key: "name", label: "Name", type: "text", hint: "Hidden on the website until you add a name." },
      { key: "role", label: "Role", type: "text", required: true },
      { key: "photo", label: "Photo", type: "image" },
    ],
  },
  faqs: {
    title: "FAQs",
    singular: "question",
    nameKey: "q",
    fields: [
      { key: "q", label: "Question", type: "text", required: true },
      { key: "a", label: "Answer", type: "textarea", hint: "Hidden on the website until you add an answer." },
    ],
  },
};

export const detailsFields: Field[] = [
  { key: "phone", label: "Main phone", type: "text", required: true, group: "Contact" },
  { key: "phone2", label: "Second phone", type: "text" },
  { key: "whatsapp", label: "WhatsApp number", type: "text", required: true },
  { key: "email", label: "Email", type: "text", required: true },
  { key: "address", label: "Address", type: "text", required: true },
  { key: "hours", label: "Opening hours", type: "text", hint: "e.g. Mon–Sat · 9.00am – 6.00pm" },
  { key: "facebook", label: "Facebook link", type: "url", group: "Social links" },
  { key: "instagram", label: "Instagram link", type: "url" },
  { key: "youtube", label: "YouTube link", type: "url" },
  { key: "heroImage", label: "Main home page photo", type: "image", required: true, group: "Home page" },
  { key: "storyVideo", label: "Story video link", type: "url" },
  { key: "brands", label: "Materials and brands you use", type: "text" },
  { key: "foundingStory", label: "Your story", type: "textarea", group: "About" },
  { key: "warranty", label: "Warranty", type: "text", hint: "e.g. 10-year warranty. Shown on every design." },
  { key: "statProjects", label: "Projects completed", type: "text", hint: "e.g. 100+" },
  { key: "statYears", label: "Years in business", type: "text" },
  { key: "statCraftsmen", label: "In-house craftsmen", type: "text" },
  { key: "statWarranty", label: "Workmanship warranty", type: "text", hint: "e.g. 10 yrs" },
  { key: "reviewQuote", label: "Review", type: "textarea", group: "Client review (with permission)" },
  { key: "reviewName", label: "Client name", type: "text" },
  { key: "reviewDetail", label: "Area and service", type: "text" },
];

export type Errors = Record<string, string>;

const isImage = (v: unknown): v is string =>
  typeof v === "string" &&
  /^\/(images|uploads|images\/uploads)\/[\w-]+\.(jpg|jpeg|png|webp)$/.test(v);

/** Keeps only known fields, in the right shape. Everything else is dropped. */
export function clean(fields: Field[], raw: unknown) {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const value: Record<string, unknown> = {};
  const errors: Errors = {};

  for (const f of fields) {
    const v = input[f.key];
    const text = typeof v === "string" ? v.trim() : "";
    switch (f.type) {
      case "number": {
        const n = typeof v === "number" ? v : text === "" ? null : Number(text.replace(/,/g, ""));
        if (n !== null && (!Number.isSafeInteger(n) || n < 0))
          errors[f.key] = "Enter a whole number, e.g. 350000.";
        else if (f.required && !n) errors[f.key] = "Please enter a price.";
        value[f.key] = n;
        break;
      }
      case "images": {
        const list = Array.isArray(v) ? [...new Set(v.filter(isImage))].slice(0, 20) : [];
        if (f.required && list.length === 0) errors[f.key] = "Please add at least one photo.";
        value[f.key] = list;
        break;
      }
      case "image":
        value[f.key] = isImage(v) ? v : "";
        if (f.required && !value[f.key]) errors[f.key] = "Please add a photo.";
        break;
      case "list":
        value[f.key] = (Array.isArray(v) ? v : [])
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim().slice(0, 200))
          .filter(Boolean)
          .slice(0, 30);
        break;
      case "select":
        if (text && !f.options?.some((o) => o.value === text)) errors[f.key] = "Please choose again.";
        else if (f.required && !text) errors[f.key] = "Please choose one.";
        value[f.key] = text;
        break;
      case "url":
        if (text && !/^https:\/\/[^\s]+$/.test(text))
          errors[f.key] = "The link must start with https://";
        value[f.key] = text.slice(0, 500);
        break;
      default:
        value[f.key] = text.slice(0, f.type === "textarea" ? 4000 : 300);
        if (f.required && !text) errors[f.key] = "Please fill this in.";
    }
  }
  return { value, errors };
}
