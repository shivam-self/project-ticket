import { useState, useEffect, useCallback } from "react";
import { getTickets } from "../api/tickets";
import TicketCard from "./TicketCard";
import Filters from "./Filters";
import "./TicketList.css";

function TicketList({ refreshKey }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    priority: "",
    status: "",
  });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.priority) params.priority = filters.priority;
      if (filters.status) params.status = filters.status;

      const response = await getTickets(params);
      setTickets(response.data);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets, refreshKey]);

  return (
    <div className="ticket-list-section">
      <h2>All Tickets</h2>
      <Filters filters={filters} onChange={setFilters} />

      {loading ? (
        <div className="loading-state">Loading tickets...</div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">No tickets found.</div>
      ) : (
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onUpdated={fetchTickets}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TicketList;
