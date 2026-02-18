import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export function getTickets(params = {}) {
  return api.get("/tickets/", { params });
}

export function createTicket(data) {
  return api.post("/tickets/", data);
}

export function updateTicket(id, data) {
  return api.patch(`/tickets/${id}/`, data);
}

export function getStats() {
  return api.get("/tickets/stats/");
}

export function classifyTicket(description) {
  return api.post("/tickets/classify/", { description });
}
