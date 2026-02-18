import { useState, useRef } from "react";
import { createTicket, classifyTicket } from "../api/tickets";
import "./TicketForm.css";

const CATEGORY_OPTIONS = [
  { value: "billing", label: "Billing" },
  { value: "technical", label: "Technical" },
  { value: "account", label: "Account" },
  { value: "general", label: "General" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

function TicketForm({ onTicketCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [classifying, setClassifying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const classifyTimeout = useRef(null);

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    setDescription(value);

    if (classifyTimeout.current) {
      clearTimeout(classifyTimeout.current);
    }

    if (value.trim().length > 20) {
      classifyTimeout.current = setTimeout(() => {
        runClassification(value);
      }, 800);
    }
  };

  const runClassification = async (text) => {
    setClassifying(true);
    try {
      const response = await classifyTicket(text);
      const data = response.data;
      if (data.suggested_category) setCategory(data.suggested_category);
      if (data.suggested_priority) setPriority(data.suggested_priority);
    } catch {
      // LLM unavailable — user can still pick manually
    } finally {
      setClassifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (!category || !priority) {
      setError("Please select a category and priority.");
      return;
    }

    setSubmitting(true);
    try {
      await createTicket({ title, description, category, priority });
      setTitle("");
      setDescription("");
      setCategory("");
      setPriority("");
      setSuccess("Ticket created successfully!");
      setTimeout(() => setSuccess(""), 3000);
      if (onTicketCreated) onTicketCreated();
    } catch (err) {
      const detail = err.response?.data;
      if (typeof detail === "object") {
        const messages = Object.values(detail).flat().join(", ");
        setError(messages);
      } else {
        setError("Failed to create ticket. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ticket-form-card">
      <h2>Submit a Ticket</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief summary of your issue"
          />
          <span className="char-count">{title.length}/200</span>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={handleDescriptionChange}
            placeholder="Describe your issue in detail..."
          />
          {classifying && (
            <span className="classify-indicator">
              <span className="spinner" /> Analyzing with AI...
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">
              Category
              {classifying && <span className="ai-badge">AI</span>}
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select category</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority">
              Priority
              {classifying && <span className="ai-badge">AI</span>}
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="">Select priority</option>
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button type="submit" className="btn-submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Create Ticket"}
        </button>
      </form>
    </div>
  );
}

export default TicketForm;
