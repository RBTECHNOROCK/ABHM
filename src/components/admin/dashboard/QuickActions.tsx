
import Link from "next/link";
import {
  ClipboardList,
  UserPlus,
  BellPlus,
  Images,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    label: "Review applications",
    description: "Check and process new applications",
    href: "/admin/applications",
    icon: ClipboardList,
  },
  {
    label: "View members",
    description: "Manage registered members",
    href: "/admin/members",
    icon: UserPlus,
  },
  {
    label: "Manage notices",
    description: "Publish and update notices",
    href: "/admin/notices",
    icon: BellPlus,
  },
  {
    label: "Manage gallery",
    description: "Manage organization photos",
    href: "/admin/gallery",
    icon: Images,
  },
];

export default function QuickActions() {
  return (
    <section className="admin-card">
      <div className="admin-card-header">
        <div>
          <h2 className="admin-card-title">Quick actions</h2>
          <p className="admin-card-description">
            Frequently used administration tools.
          </p>
        </div>
      </div>

      <div className="admin-quick-actions">
        {actions.map(({ label, description, href, icon: Icon }) => (
          <Link key={href} href={href} className="admin-quick-action">
            <span className="admin-quick-action-icon">
              <Icon size={20} />
            </span>

            <span className="admin-quick-action-content">
              <span className="admin-quick-action-title">{label}</span>
              <span className="admin-quick-action-description">
                {description}
              </span>
            </span>

            <ArrowUpRight size={17} className="admin-quick-action-arrow" />
          </Link>
        ))}
      </div>
    </section>
  );
}
