import { Suspense } from "react";
import { SiteProvider } from "@/components/site-context";
import { getContent } from "@/lib/content";
import { ContactActions } from "./contact-actions";
import { Footer } from "./footer";
import { Header } from "./header";

/** Header, footer and shared content around every public page. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const { details, designs } = await getContent();
  return (
    <SiteProvider details={details} designs={designs}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      {/* Header reads the URL, which is unknown at build time on some routes. */}
      <Suspense fallback={<div className="min-h-18 xl:min-h-25" />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer details={details} />
      <ContactActions details={details} />
    </SiteProvider>
  );
}
