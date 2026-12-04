import Link from "next/link";

export function Breadcrumbs({
  trail,
  current,
}: {
  trail?: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-x-1.5">
        {[{ label: "Home", href: "/" }, ...(trail ?? [])].map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-block py-2 underline hover:text-green">
              {item.label}
            </Link>{" "}
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="py-2 text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
