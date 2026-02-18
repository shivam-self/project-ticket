import { useState, useCallback } from "react";
import TicketForm from "./components/TicketForm";
import TicketList from "./components/TicketList";
import StatsBoard from "./components/StatsBoard";
import "./App.css";

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTicketCreated = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Support Ticket System</h1>
      </header>

      <main className="app-main">
        <div className="left-column">
          <TicketForm onTicketCreated={handleTicketCreated} />
          <StatsBoard refreshKey={refreshKey} />
        </div>
        <div className="right-column">
          <TicketList refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}

export default App;
