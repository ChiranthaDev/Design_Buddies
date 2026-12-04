"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, HeartIcon, MenuIcon, PhoneIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { useSavedDesigns, useSite } from "@/components/site-context";
import { mainNav, telHref } from "@/lib/site";
import { useRef } from "react";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const saved = useSavedDesigns();
  const { details } = useSite();
  const menu = useRef<HTMLDialogElement>(null);

  // The home page has a dark hero, so its header is dark too.
  const onDark = pathname === "/";
  const closeMenu = () => menu.current?.close();

  return (
    <header
      className={
        onDark
          ? "z-20 bg-forest text-white xl:absolute xl:inset-x-0 xl:top-0 xl:bg-transparent"
          : "border-b border-line bg-cream text-ink"
      }
    >
      <div className="container-site flex min-h-18 items-center justify-between gap-2 sm:gap-4 xl:min-h-25">
        <Logo onDark={onDark} />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex gap-7">
            {mainNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "flex min-h-11 items-center border-b-2 text-[0.9375rem] font-semibold transition-colors",
                      active
                        ? onDark
                          ? "border-sand text-sand"
                          : "border-green text-green"
                        : "border-transparent",
                      onDark ? "hover:text-sand" : "hover:text-green",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 xl:gap-3">
          <Link
            href="/contact"
            aria-label={`Quote list, ${saved.length} saved`}
            className="relative flex size-11 items-center justify-center"
          >
            <HeartIcon size={22} />
            {saved.length > 0 && (
              <span className="absolute top-0 right-0 flex size-5 items-center justify-center rounded-full bg-sand text-[0.8125rem] font-bold text-ink">
                {saved.length}
              </span>
            )}
          </Link>
          <a
            href={telHref(details.phone)}
            className="hidden min-h-11 items-center gap-2 text-[0.9375rem] font-semibold whitespace-nowrap xl:flex"
          >
            <PhoneIcon size={18} />
            {details.phone}
          </a>
          <div className="hidden xl:block">
            <ButtonLink href="/contact" variant={onDark ? "dark-primary" : "primary"}>
              Get a quote
            </ButtonLink>
          </div>
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className="flex size-11 items-center justify-center xl:hidden"
          >
            <MenuIcon size={24} />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeMenu();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-forest text-white backdrop:bg-ink/60"
      >
        <div className="flex min-h-full flex-col gap-6 px-5 py-3">
          <div className="flex min-h-12 items-center justify-between">
            <p className="font-semibold">Menu</p>
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className="flex size-11 items-center justify-center"
            >
              <CloseIcon size={24} />
            </button>
          </div>
          <nav aria-label="Mobile">
            <ul>
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="border-b border-white/10">
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-14 items-center text-lg font-semibold ${active ? "text-sand" : ""}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-auto flex flex-col gap-3 pb-4">
            <ButtonLink href="/contact" variant="dark-primary" onClick={closeMenu}>
              Get a quote
            </ButtonLink>
            <a
              href={telHref(details.phone)}
              className="flex min-h-12 items-center justify-center gap-2 font-semibold"
            >
              <PhoneIcon size={18} />
              {details.phone}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
