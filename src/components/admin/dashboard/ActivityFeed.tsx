
import { Activity, Clock } from "lucide-react";

export default function ActivityFeed() {
  return (
    <section className="admin-card">
      <div className="admin-card-header">
        <div>
          <h2 className="admin-card-title">Recent activity</h2>
          <p className="admin-card-description">
            Organization activity and administrative updates.
          </p>
        </div>

        <span className="admin-stat-icon">
          <Activity size={19} />
        </span>
      </div>

      <div className="admin-activity-list">
        <div className="admin-activity-item">
          <span className="admin-activity-dot" />

          <div>
            <p className="admin-activity-title">
              Activity tracking is not connected yet.
            </p>

            <p className="admin-activity-time">
              <Clock size={12} />
              Waiting for backend activity API
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
