import { useState, useEffect } from "react";
import { getStats } from "../api/tickets";
import "./StatsBoard.css";

function StatsBoard({ refreshKey }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const response = await getStats();
        setStats(response.data);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [refreshKey]);

  if (loading) return <div className="stats-loading">Loading stats...</div>;
  if (!stats) return null;

  return (
    <div className="stats-board">
      <h2>Dashboard</h2>

      <div className="stats-overview">
        <div className="stat-card">
          <span className="stat-value">{stats.total_tickets}</span>
          <span className="stat-label">Total Tickets</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.open_tickets}</span>
          <span className="stat-label">Open</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.avg_tickets_per_day}</span>
          <span className="stat-label">Avg / Day</span>
        </div>
      </div>

      <div className="breakdown-section">
        <div className="breakdown-card">
          <h3>By Priority</h3>
          <ul>
            {Object.entries(stats.priority_breakdown).map(([key, val]) => (
              <li key={key}>
                <span className={`dot priority-${key}`} />
                <span className="breakdown-label">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
                <span className="breakdown-value">{val}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="breakdown-card">
          <h3>By Category</h3>
          <ul>
            {Object.entries(stats.category_breakdown).map(([key, val]) => (
              <li key={key}>
                <span className={`dot category-${key}`} />
                <span className="breakdown-label">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
                <span className="breakdown-value">{val}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default StatsBoard;
