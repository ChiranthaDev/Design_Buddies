"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon } from "@/components/icons";

const links = [
  { href: "/admin", label: "Enquiries" },
  { href: "/admin/designs", label: "Designs" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/team", label: "Team" },
  { href: "/admin/faqs", label: "FAQs" },
  { href: "/admin/details", label: "Company details" },
  { href: "/admin/account", label: "Account" },
];

export function AdminNav({ newLeads }: { newLeads: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);
  const badge = newLeads > 0 && (
    <span className="rounded-full bg-sand px-2 text-sm text-ink">{newLeads} new</span>
  );

  return (
    <nav aria-label="Admin" className="border-b border-line bg-white">
      <div className="container-site lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-menu"
          onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full items-center justify-between gap-3 font-semibold"
        >
          <span className="flex items-center gap-2">
            {links.find((l) => isActive(l.href))?.label ?? "Menu"} {badge}
          </span>
          <span className="flex items-center gap-2 text-sm text-muted">
            Menu <MenuIcon size={20} />
          </span>
        </button>
      </div>
      <ul
        id="admin-menu"
        className={`container-site ${open ? "grid" : "hidden"} grid-cols-2 gap-2 pb-4 sm:grid-cols-4 lg:flex lg:gap-0 lg:pb-0`}
      >
        {links.map(({ href, label }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-2 rounded-card border px-4 text-sm font-semibold lg:rounded-none lg:border-0 lg:border-b-3 ${active ? "border-green" : "border-line text-muted hover:text-ink lg:border-transparent"}`}
              >
                {label}
                {href === "/admin" && badge}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
