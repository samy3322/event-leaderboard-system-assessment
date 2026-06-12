import { useEffect, useState } from "react";
import Link from "next/link";

const Home = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => setEvents(data))
      .catch(() => setEvents([]));
  }, []);

  return (
    <div style={{ padding: "40px", fontFamily: "Arial, sans-serif", maxWidth: "800px", margin: "0 auto", backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "20px", color: "#1a1a1a" }}>Event Leaderboard System</h1>
      
      <Link href="/create-event">
        <button style={{ padding: "12px 24px", fontSize: "16px", cursor: "pointer", marginBottom: "30px", backgroundColor: "#2563eb", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}>
          Create New Event
        </button>
      </Link>

      <h2 style={{ fontSize: "24px", marginBottom: "15px", color: "#1a1a1a" }}>Events</h2>
      
      {events?.length === 0 ? (
        <p style={{ color: "#666666" }}>No events yet. Create one!</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {events?.map((event) => (
            <Link key={event._id} href={`/event/${event._id}`} style={{ textDecoration: "none" }}>
              <div style={{
                padding: "15px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                cursor: "pointer",
                backgroundColor: event.status === "closed" ? "#f3f4f6" : "#ffffff"
              }}>
                <h3 style={{ margin: "0 0 5px 0", color: "#1a1a1a" }}>{event.name}</h3>
                <p style={{ margin: 0, color: "#4b5563", fontSize: "14px" }}>
                  Status: <span style={{ fontWeight: "bold", color: event.status === "active" ? "#059669" : event.status === "closed" ? "#dc2626" : "#d97706" }}>{event.status}</span> | Min Score: {event.minScoreToQualify} | Players/Board: {event.playersPerBoard}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
