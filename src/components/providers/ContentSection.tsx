export function ContentSection({
  children,
  cream = false,
}: {
  children: React.ReactNode;
  cream?: boolean;
}) {
  return (
    <section className={`section ${cream ? "section-cream" : ""}`}>
      <div className="container">{children}</div>
    </section>
  );
}
