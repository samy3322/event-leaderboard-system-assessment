import { useState } from "react";
import { useRouter } from "next/router";

const CreateEvent = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [minScore, setMinScore] = useState(10);
  const [playersPerBoard, setPlayersPerBoard] = useState(20);

  const handleSubmit = async () => {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, minScoreToQualify: minScore, playersPerBoard }),
    });

    if (res.ok) {
      router.push("/");
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial, sans-serif", maxWidth: "500px", margin: "0 auto", backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "28px", marginBottom: "20px", color: "#1a1a1a" }}>Create Event</h1>
      
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#374151" }}>Event Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", backgroundColor: "#ffffff", color: "#1a1a1a" }}
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#374151" }}>Min Score to Qualify</label>
        <input
          type="number"
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
          style={{ width: "100%", padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", backgroundColor: "#ffffff", color: "#1a1a1a" }}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#374151" }}>Players Per Board</label>
        <input
          type="number"
          value={playersPerBoard}
          onChange={(e) => setPlayersPerBoard(Number(e.target.value))}
          style={{ width: "100%", padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", backgroundColor: "#ffffff", color: "#1a1a1a" }}
        />
      </div>

      <button
        onClick={handleSubmit}
        style={{ padding: "12px 24px", fontSize: "16px", cursor: "pointer", backgroundColor: "#2563eb", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}
      >
        Create Event
      </button>
    </div>
  );
};

export default CreateEvent;
