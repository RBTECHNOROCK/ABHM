export default function PageHeader({
  eyebrow = "ABHM MANAGEMENT",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[11px] font-bold tracking-[.18em] text-[#E87B27]">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#15274B] sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
