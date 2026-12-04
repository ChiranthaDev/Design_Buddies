import Image from "next/image";
import Link from "next/link";
import { CallbackForm } from "@/components/callback-form";
import { HomeCollections } from "@/components/home-collections";
import {
  ArrowDownIcon,
  ChatIcon,
  CheckIcon,
  DiamondIcon,
  HouseIcon,
  PlayIcon,
} from "@/components/icons";
import { Photo } from "@/components/photo";
import { ProjectCard } from "@/components/project-card";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { steps } from "@/data/labels";
import { getContent } from "@/lib/content";
import { ph, whatsapp } from "@/lib/site";

const points = [
  { Icon: HouseIcon, lines: ["Premium", "Interior Solutions"] },
  { Icon: DiamondIcon, lines: ["Modern &", "Functional Designs"] },
  { Icon: CheckIcon, lines: ["Trusted by", "Homeowners"] },
];

export default async function Home() {
  const { details, projects, services } = await getContent();
  const [main, ...others] = projects.slice(0, 3);
  const reasons = [
    { title: "Made to measure", text: "Every piece is designed for your exact space and routine." },
    {
      title: "Premium materials",
      text: ph(details.brands, "Name board, hardware and aluminium brands you use"),
    },
    { title: "See it before we build", text: "3D designs so you approve every detail first." },
    { title: "Clear, fixed quotes", text: "Itemised pricing after measurement — no surprises." },
  ].filter((r) => r.text);
  const quote = ph(details.reviewQuote, "A real client review, one or two sentences, used with permission.");
  const story = details.storyVideo;
  const storyContent = (
    <>
      <span className="flex size-14 items-center justify-center rounded-full border border-white/60">
        <PlayIcon size={18} />
      </span>
      {story ? "Watch Our Story" : "Our Story"}
    </>
  );
  const storyClass =
    "flex min-h-14 items-center justify-center gap-4 font-semibold hover:text-sand";

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest text-white">
        <Image
          src={details.heroImage}
          alt="Work by Design Buddies"
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          quality={60}
          className="-z-20 object-cover object-[60%_50%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest via-forest/80 to-forest/60 lg:bg-linear-to-r lg:from-forest lg:from-20% lg:via-forest/75 lg:via-50% lg:to-forest/10" />
        <div className="absolute inset-x-0 top-0 -z-10 hidden h-40 bg-linear-to-b from-forest to-transparent lg:block" />
        <div className="container-site flex flex-col gap-6 pt-10 pb-10 sm:gap-7 sm:pt-16 xl:pt-48 xl:pb-14">
          <p className="text-[0.8125rem] font-semibold tracking-[0.3em] text-gold uppercase lg:text-base lg:tracking-[0.4em]">
            Design · Create · Inspire
          </p>
          <h1 className="max-w-3xl text-[2.625rem] leading-[1.05] font-semibold tracking-tight lg:text-[5rem]">
            Transform Your Space Into Something <span className="text-sand">Extraordinary.</span>
          </h1>
          <p className="text-lg lg:text-xl">
            Interior Design <span className="text-gold">|</span> Kitchen & Wardrobe{" "}
            <span className="text-gold">|</span> Aluminium Doors & Windows
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-9">
            <ButtonLink href="/projects" variant="dark-primary" className="min-h-14">
              Explore Our Projects <span aria-hidden="true">→</span>
            </ButtonLink>
            {story ? (
              <a href={story} target="_blank" rel="noopener noreferrer" className={storyClass}>
                {storyContent}
              </a>
            ) : (
              <Link href="/about" className={storyClass}>
                {storyContent}
              </Link>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-white/20 pt-7 lg:border-0">
            <ul className="grid flex-1 grid-cols-3 gap-3 lg:flex lg:gap-12">
              {points.map(({ Icon, lines }) => (
                <li
                  key={lines[0]}
                  className="flex flex-col items-center gap-3 text-center text-sm lg:flex-row lg:gap-5 lg:text-left lg:text-base"
                >
                  <span className="text-sand">
                    <Icon size={36} />
                  </span>
                  <span>
                    {lines[0]}
                    <br />
                    {lines[1]}
                  </span>
                </li>
              ))}
            </ul>
            <a
              href="#services"
              aria-label="Scroll to services"
              className="hidden size-14 items-center justify-center rounded-full border border-white/60 hover:bg-white/10 lg:flex"
            >
              <ArrowDownIcon />
            </a>
          </div>
        </div>
      </section>

      <section id="services" className="container-site section">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            <Eyebrow>What we do</Eyebrow>
            <h2 className="heading max-w-2xl">
              Four specialities. One team from first sketch to final fitting.
            </h2>
          </div>
          <TextLink href="/services">All services</TextLink>
        </div>
        <ul className="relative -mx-5 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-3 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {services.map((s) => (
            <li
              key={s.id}
              className="flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-card border border-line bg-white lg:w-auto"
            >
              <Photo
                src={s.cardImage}
                alt=""
                sizes="(min-width: 1024px) 25vw, 288px"
                className="aspect-[5/4] rounded-none"
                badge={s.badge}
              />
              <div className="flex flex-1 flex-col gap-2 p-6">
                <h3 className="text-h3">{s.name}</h3>
                <p className="text-sm text-muted">{s.short}</p>
                <TextLink href={`/services#${s.id}`} className="mt-auto">
                  Explore<span className="sr-only"> {s.name}</span>
                </TextLink>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {main && (
      <section className="container-site section pt-0!">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            <Eyebrow>Our projects</Eyebrow>
            <h2 className="heading max-w-md">Real homes. Real transformations.</h2>
          </div>
          <TextLink href="/projects">View all projects</TextLink>
        </div>
        <div className="grid gap-7 lg:grid-cols-[1.9fr_1fr]">
          <ProjectCard
            project={main}
            className="aspect-[4/3] lg:aspect-[8/5]"
            sizes="(min-width: 1024px) 64vw, 100vw"
          />
          <div className="hidden flex-col gap-7 sm:grid sm:grid-cols-2 lg:flex">
            {others.map((p) => (
              <ProjectCard key={p.slug} project={p} className="aspect-[2/1]" />
            ))}
          </div>
        </div>
      </section>
      )}

      <section className="border-y border-line bg-white">
        <div className="container-site section">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex max-w-2xl flex-col gap-3">
              <Eyebrow>Collections</Eyebrow>
              <h2 className="heading">Start from a design you love</h2>
              <p className="text-muted">
                Every design is made to measure. Save the ones you like and request one quote for
                all of them.
              </p>
            </div>
            <TextLink href="/collections/kitchens">Browse all collections</TextLink>
          </div>
          <HomeCollections />
          <p className="mt-8 text-sm text-muted">
            Indicative starting prices. Your final quote follows a free site measurement.
          </p>
        </div>
      </section>

      <section className="container-site section grid gap-10 lg:grid-cols-[1fr_1.9fr]">
        <div className="flex flex-col items-start gap-4">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="heading">From first visit to final fitting</h2>
          <p className="text-muted">
            A clear four-step process, with one point of contact the whole way.
          </p>
          <ButtonLink href="/contact" className="mt-3">
            Book a free consultation
          </ButtonLink>
        </div>
        <ol className="grid gap-5 sm:grid-cols-2">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-card bg-linen p-7">
              <p className="text-[2rem] font-medium text-bronze">0{i + 1}</p>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-[0.9375rem] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-linen">
        <div className="container-site section grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Photo
            src="/images/sage-kitchen-drawers.jpg"
            alt="Pull-out kitchen drawers with built-in racks"
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="aspect-[6/5]"
          />
          <div className="flex flex-col gap-6">
            <Eyebrow>Why Design Buddies</Eyebrow>
            <h2 className="heading">Quality you can see. A team you can trust.</h2>
            <dl className="grid gap-6 sm:grid-cols-2">
              {reasons.map((r) => (
                <div key={r.title}>
                  <dt className="font-bold">{r.title}</dt>
                  <dd className="mt-1 text-[0.9375rem] text-muted">{r.text}</dd>
                </div>
              ))}
            </dl>
            {quote && (
              <figure className="rounded-card bg-white p-8">
                <blockquote className="text-lg">“{quote}”</blockquote>
                <figcaption className="mt-4 text-sm">
                  <strong>{ph(details.reviewName, "Client name")}</strong>
                  <span className="block text-muted">{ph(details.reviewDetail, "Area · service")}</span>
                </figcaption>
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="bg-forest text-white">
        <div className="container-site section grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h2 className="heading">Planning a kitchen, wardrobe or new windows?</h2>
            <p className="text-white/80">
              Leave your number and we&apos;ll call you back within one working day.
            </p>
            <a
              href={whatsapp(details)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-3 font-semibold text-sand hover:underline"
            >
              <ChatIcon /> Or chat on WhatsApp · {details.phone}
            </a>
          </div>
          <CallbackForm />
        </div>
      </section>
    </>
  );
}
