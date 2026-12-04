import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

export function PageNotFound() {
  return (
    <section className="container-site flex flex-col items-start gap-5 py-20">
      <Eyebrow>Error 404</Eyebrow>
      <h1 className="text-h2 lg:text-display">Page not found</h1>
      <p className="text-lg text-muted">
        The page you are looking for has moved or does not exist.
      </p>
      <ButtonLink href="/">Back to home</ButtonLink>
    </section>
  );
}
