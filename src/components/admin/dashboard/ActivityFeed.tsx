"use client";

import { Clock } from "lucide-react";

interface Props {
  data?: any[];
}

export default function ActivityFeed({ data = [] }: Props) {
  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h3 className="admin-card-title">Recent Activity</h3>
      </div>

      {data.length === 0 ? (
        <div className="admin-empty-state">
          <p>No recent activity.</p>
        </div>
      ) : (
        <div className="admin-activity-list">
          {data.slice(0, 6).map((item, i) => (
            <div key={item._id || i} className="admin-activity-item">
              <span className="admin-activity-dot" />
              <div>
                <div className="admin-activity-title">
                  {item.title ||
                    item.description ||
                    `${item.fullName || "User"} submitted an application`}
                </div>
                <div className="admin-activity-time">
                  <Clock size={11} />
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString("en-IN")
                    : "Just now"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}