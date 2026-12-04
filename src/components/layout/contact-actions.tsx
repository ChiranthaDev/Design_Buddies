import Link from "next/link";
import { ChatIcon } from "@/components/icons";
import type { Details } from "@/data/types";
import { telHref, whatsapp } from "@/lib/site";

const pill =
  "flex min-h-12 items-center justify-center rounded-full border px-3 text-sm font-semibold";

/** Phone: bar fixed to the bottom of the screen. Desktop: floating WhatsApp button. */
export function ContactActions({ details }: { details: Details }) {
  return (
    <>
      <div className="sticky bottom-0 z-30 grid grid-cols-[1fr_1fr_1.3fr] gap-2 border-t border-line bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={telHref(details.phone)} className={`${pill} border-line text-ink`}>
          Call
        </a>
        <a
          href={whatsapp(details)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pill} border-line text-ink`}
        >
          WhatsApp
        </a>
        <Link href="/contact" className={`${pill} border-green bg-green text-white`}>
          Get a quote
        </Link>
      </div>

      <a
        href={whatsapp(details)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-6 bottom-6 z-30 hidden size-14 items-center justify-center rounded-full border border-white/20 bg-green text-white shadow-lg transition-colors hover:bg-forest lg:flex"
      >
        <ChatIcon size={24} />
      </a>
    </>
  );
}
