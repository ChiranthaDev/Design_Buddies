import type { Details } from "@/data/types";

/** Menus and small helpers. Company details are edited in /admin. */
export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Collections", href: "/collections" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const serviceNav = [
  { label: "Interior design", href: "/services#interior-design" },
  { label: "Kitchens", href: "/services#kitchens" },
  { label: "Wardrobes", href: "/services#wardrobes" },
  { label: "Aluminium doors & windows", href: "/services#aluminium" },
];

/** "071 300 1717" or "+94 71 300 1717" to "94713001717". */
export const intlPhone = (phone: string) => phone.replace(/\D/g, "").replace(/^0/, "94");

export const telHref = (phone: string) => `tel:+${intlPhone(phone)}`;

export function whatsapp(details: Pick<Details, "whatsapp">, message?: string) {
  const base = `https://wa.me/${intlPhone(details.whatsapp)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const directions = (details: Pick<Details, "address">) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Design Buddies, ${details.address}, Sri Lanka`,
  )}`;

/** True while developing; false on the live website. */
export const showPlaceholders = process.env.NODE_ENV !== "production";

/** The value, or a [hint] while developing, or "" on the live website. */
export function ph(value: string, hint: string) {
  return value || (showPlaceholders ? `[${hint}]` : "");
}

// A non-breaking space keeps "LKR" and the amount on one line.
export const lkr = (amount: number) => `LKR ${amount.toLocaleString("en-US")}`;
