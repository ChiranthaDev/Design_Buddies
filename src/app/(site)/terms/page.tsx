import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Terms" };

export default async function TermsPage() {
  const { details } = await getContent();
  return (
    <div className="container-site flex flex-col gap-5 pt-8 pb-20 [&_h2]:text-h3 [&_p]:max-w-2xl">
      <Breadcrumbs current="Terms" />
      <h1 className="title">Terms</h1>
      <h2>Prices</h2>
      <p>
        Prices on this website are indicative starting points in Sri Lankan rupees. Your price is
        confirmed in an itemised quote after a site measurement.
      </p>
      <h2>Quote requests</h2>
      <p>Sending a quote or callback request does not place an order or commit you to buy.</p>
      <h2>Photos and designs</h2>
      <p>
        Photos show completed work unless marked as a design concept. Colours can look different on
        screen, and each project is made to measure, so results vary.
      </p>
      <h2>Questions</h2>
      <p>
        Call {details.phone} or email {details.email}.
      </p>
    </div>
  );
}
