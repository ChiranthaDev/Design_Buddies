import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Privacy" };

export default async function PrivacyPage() {
  const { details } = await getContent();
  return (
    <div className="container-site flex flex-col gap-5 pt-8 pb-20 [&_h2]:text-h3 [&_p]:max-w-2xl">
      <Breadcrumbs current="Privacy" />
      <h1 className="title">Privacy</h1>
      <h2>What we collect</h2>
      <p>
        When you request a quote or callback, we store the details you enter: your name, phone
        number, the services and designs you choose, and any email, area, measurements, budget or
        notes you add.
      </p>
      <h2>How we use it</h2>
      <p>We use these details to contact you, prepare your quote and carry out your project.</p>
      <h2>Keeping the website safe</h2>
      <p>
        We keep your internet (IP) address for about a day when you send a form, to block spam and
        abuse. The website uses no advertising or tracking cookies.
      </p>
      <h2>Saved designs</h2>
      <p>
        Designs you save are kept in your own browser. We only receive them if you send a quote
        request.
      </p>
      <h2>Other services</h2>
      <p>
        If you choose to open WhatsApp, Google Maps or our social pages, those services handle your
        information under their own privacy policies.
      </p>
      <h2>Questions</h2>
      <p>
        To see, correct or delete your details, call {details.phone} or email {details.email}.
      </p>
    </div>
  );
}
