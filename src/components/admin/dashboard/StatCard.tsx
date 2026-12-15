
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
}

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: StatCardProps) {
  const displayValue =
    typeof value === "number" ? value.toLocaleString("en-IN") : value;

  return (
    <article className="admin-stat-card">
      <div className="admin-stat-top">
        <div>
          <p className="admin-stat-label">{label}</p>
          <p className="admin-stat-value">{displayValue}</p>
          {hint && <p className="admin-stat-change">{hint}</p>}
        </div>

        <span className="admin-stat-icon">
          <Icon size={21} />
        </span>
      </div>
    </article>
  );
}
