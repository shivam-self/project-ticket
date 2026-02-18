import { useState } from "react";
import { updateTicket } from "../api/tickets";
import "./TicketCard.css";

const STATUS_FLOW = ["open", "in_progress", "resolved", "closed"];

const STATUS_LABELS = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const PRIORITY_COLORS = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

function TicketCard({ ticket, onUpdated }) {
  const [updating, setUpdating] = useState(false);

  const createdAt = new Date(ticket.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const truncatedDesc =
    ticket.description.length > 120
      ? ticket.description.substring(0, 120) + "..."
      : ticket.description;

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setUpdating(true);
    try {
      await updateTicket(ticket.id, { status: newStatus });
      if (onUpdated) onUpdated();
    } catch {
      // silent fail
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="ticket-card">
      <div className="ticket-header">
        <h3 className="ticket-title">{ticket.title}</h3>
        <span
          className="priority-badge"
          style={{ backgroundColor: PRIORITY_COLORS[ticket.priority] }}
        >
          {ticket.priority}
        </span>
      </div>

      <p className="ticket-desc">{truncatedDesc}</p>

      <div className="ticket-meta">
        <span className="category-tag">{ticket.category}</span>

        <select
          className="status-select"
          value={ticket.status}
          onChange={handleStatusChange}
          disabled={updating}
        >
          {STATUS_FLOW.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <span className="ticket-date">{createdAt}</span>
      </div>
    </div>
  );
}

export default TicketCard;
