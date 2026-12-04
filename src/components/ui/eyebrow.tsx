/** Small uppercase label. Bronze on light backgrounds, gold on dark green. */
export function Eyebrow({
  onDark = false,
  children,
}: {
  onDark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <p className={`text-eyebrow uppercase ${onDark ? "text-gold" : "text-bronze"}`}>
      {children}
    </p>
  );
}
