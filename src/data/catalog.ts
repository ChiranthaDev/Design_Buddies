/** The four collections, and the choices offered on their design pages. */
export const categories = [
  {
    slug: "kitchens",
    label: "Kitchens",
    singular: "kitchen",
    title: "Kitchen collection",
    service: "kitchen",
    image: "/images/sage-kitchen-storage.jpg",
  },
  {
    slug: "wardrobes",
    label: "Wardrobes",
    singular: "wardrobe",
    title: "Wardrobe collection",
    service: "wardrobe",
    image: "/images/living-room-concept.jpg",
  },
  {
    slug: "doors",
    label: "Doors",
    singular: "door",
    title: "Door collection",
    service: "aluminium",
    image: "/images/sliding-doors-2.jpg",
  },
  {
    slug: "windows",
    label: "Windows",
    singular: "window",
    title: "Window collection",
    service: "aluminium",
    image: "/images/sliding-window-4.jpg",
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export const swatches: Record<string, string> = {
  Sage: "#c9cda6",
  Graphite: "#54616b",
  Teal: "#0f8f90",
  Grey: "#b9c1c6",
  Black: "#22252a",
  White: "#f4f4f1",
  Cream: "#efe4cc",
  Olive: "#5f6b48",
  Blue: "#1f4e79",
  Oak: "#b98a5a",
  Walnut: "#6b4a34",
};

/** Choices offered on each design page, sent with the quote request. */
export const options: Record<CategorySlug, { finishes: string[]; layouts: string[] }> = {
  kitchens: {
    finishes: ["Sage", "Graphite", "Teal", "White"],
    layouts: ["Island", "L-shaped", "U-shaped", "Straight"],
  },
  wardrobes: { finishes: ["Grey", "Graphite", "White"], layouts: ["Hinged", "Sliding", "Walk-in"] },
  doors: { finishes: ["Black", "White"], layouts: ["Sliding", "Stacking", "Double"] },
  windows: { finishes: ["White", "Black"], layouts: ["Sliding", "Casement", "Awning", "Fixed"] },
};

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const designHref = (d: { category: string; slug: string }) =>
  `/collections/${d.category}/${d.slug}`;
