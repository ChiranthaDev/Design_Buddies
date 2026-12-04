import Link from "next/link";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "@/components/icons";
import type { Details } from "@/data/types";
import { directions, ph, serviceNav, telHref, whatsapp } from "@/lib/site";
import { Logo } from "./logo";

const explore = [
  { label: "Services", href: "/services" },
  { label: "Collections", href: "/collections" },
  { label: "Projects", href: "/projects" },
  { label: "About us", href: "/about" },
  { label: "Get a quote", href: "/contact" },
];

const linkClass =
  "inline-flex min-h-11 items-center hover:text-sand hover:underline lg:min-h-8";

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 text-eyebrow text-gold uppercase">{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ details }: { details: Details }) {
  const social = [
    { label: "Facebook", href: details.facebook, Icon: FacebookIcon },
    { label: "Instagram", href: details.instagram, Icon: InstagramIcon },
    { label: "YouTube", href: details.youtube, Icon: YouTubeIcon },
  ];
  return (
    <footer className="bg-footer text-[0.9375rem] text-white/80">
      <div className="container-site pt-14 pb-10 lg:pt-18">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-5 lg:col-span-1">
            <Logo onDark />
            <p className="max-w-xs leading-relaxed">
              Interiors, kitchens, wardrobes and aluminium doors & windows — designed,
              made and installed in Sri Lanka.
            </p>
            <ul className="flex gap-2">
              {social.map(({ label, href, Icon }) => {
                const box =
                  "flex size-11 items-center justify-center rounded-full border border-white/20 text-white";
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className={`${box} transition-colors hover:border-sand hover:text-sand`}
                      >
                        <Icon size={18} />
                      </a>
                    ) : (
                      <span className={box}>
                        <Icon size={18} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <LinkColumn title="Explore" links={explore} />
          <LinkColumn title="Services" links={serviceNav} />

          <div className="col-span-2 lg:col-span-1">
            <h2 className="mb-3 text-eyebrow text-gold uppercase">Visit or call</h2>
            <ul className="flex flex-col gap-1">
              <li>
                <a
                  href={telHref(details.phone)}
                  className="inline-flex min-h-11 items-center text-lg font-bold text-white hover:text-sand"
                >
                  {details.phone}
                </a>
              </li>
              <li>
                <a
                  href={whatsapp(details)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  WhatsApp us
                </a>
              </li>
              {details.phone2 && (
                <li>
                  <a href={telHref(details.phone2)} className={linkClass}>
                    {details.phone2}
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${details.email}`} className={linkClass}>
                  {details.email}
                </a>
              </li>
              <li>
                <a
                  href={directions(details)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {details.address}
                </a>
              </li>
              {ph(details.hours, "Opening hours") && (
                <li className="py-1">{ph(details.hours, "Opening hours")}</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/70 lg:flex-row lg:items-center lg:justify-between lg:pr-16">
          <p>© 2026 Design Buddies (Pvt) Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link href="/privacy" className="inline-flex min-h-11 items-center underline hover:text-sand">
              Privacy
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center underline hover:text-sand">
              Terms
            </Link>
            <span>Build your dream.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
