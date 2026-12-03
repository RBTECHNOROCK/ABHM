"use client";
import { useEffect, useState } from "react";
import styles from "./dashboard.module.css"; // or whatever CSS module it uses

export default function RecentApplications() {
  const [apps, setApps] = useState([]);
  
  useEffect(() => {
    fetch("/api/applications", { credentials: "include" })
      .then(res => res.json())
      .then(json => { if (json.success) setApps(json.data.slice(0, 5)); })
      .catch(console.error);
  }, []);

  return (
    <section className={styles.panel} style={{ marginTop: 24 }}>
      <div className={styles.panelHead}>
        <div>
          <h2>Recent applications</h2>
          <p>Latest membership requests</p>
        </div>
      </div>
      <div className={styles.tableWrap}>
         <table className={styles.table}>
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Region</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {apps.length === 0 ? (
                <tr><td colSpan={3} style={{ textAlign: "center", padding: 20 }}>No applications yet.</td></tr>
              ) : (
                apps.map((a: any) => (
                  <tr key={a._id}>
                    <td><strong>{a.fullName}</strong><br/><small>{a.applicationNo}</small></td>
                    <td>{a.district}, {a.state}</td>
                    <td>{a.status}</td>
                  </tr>
                ))
              )}
            </tbody>
         </table>
      </div>
    </section>
  );
}