import Image from "next/image";
import Link from "next/link";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Design Buddies home"
      className="flex min-h-11 items-center gap-2 sm:gap-3"
    >
      <Image
        src="/images/logo-mark.png"
        alt=""
        width={280}
        height={304}
        className={`h-10 w-auto xl:h-12 ${onDark ? "" : "brightness-75"}`}
      />
      <span
        className={`flex flex-col gap-0.5 leading-tight sm:border-l sm:pl-3 ${onDark ? "border-white/20" : "border-line"}`}
      >
        <span
          className={`text-sm font-bold tracking-wide min-[360px]:text-base whitespace-nowrap ${onDark ? "text-white" : "text-ink"}`}
        >
          DESIGN BUDDIES
        </span>
        <span
          className={`hidden text-[0.8125rem] font-semibold tracking-[0.12em] whitespace-nowrap sm:block ${onDark ? "text-gold" : "text-bronze"}`}
        >
          DESIGN · CREATE · INSPIRE
        </span>
      </span>
    </Link>
  );
}
