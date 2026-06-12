import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const EventDashboard = () => {
  const router = useRouter();
  const { id: eventId } = router.query;

  

  const [event, setEvent] = useState<any>(null);
  const [playerId, setPlayerId] = useState("");
  const [points, setPoints] = useState(0);
  const [boardNumber, setBoardNumber] = useState(1);
  const [leaderboard, setLeaderboard] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [totalBoards, setTotalBoards] = useState(0);
  
  // Bulk creation state
  const [bulkStart, setBulkStart] = useState(1);
  const [bulkEnd, setBulkEnd] = useState(20);
  const [bulkPoints, setBulkPoints] = useState(15);

  useEffect(() => {
    if (!eventId) return;
    
    fetch(`/api/events/${eventId}`)
      .then((res) => res.json())
      .then((data) => {
        setEvent(data);
        // Calculate total boards from qualifiedCount
        const boards = Math.ceil(data.qualifiedCount / data.playersPerBoard) || 1;
        setTotalBoards(boards);
      })
      .catch(() => setEvent(null));
  }, [eventId]);

  const handleRecordAction = async () => {
    if (!playerId || !points) return;
    
    const res = await fetch(`/api/events/${eventId}/actions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, points: Number(points) }),
    });
    
    const data = await res.json();
    setMessage(`Status: ${data.status}${data.boardNumber ? ` | Board: ${data.boardNumber}` : ""}`);
    
    if (data.status === "qualified" || data.status === "already_qualified") {
      // Update total boards
      if (data.boardNumber > totalBoards) {
        setTotalBoards(data.boardNumber);
      }
      fetchLeaderboard();
    }
  };

  // Bulk create players with range
  const handleBulkCreate = async () => {
    if (!bulkStart || !bulkEnd || !bulkPoints) return;
    
    const results: string[] = [];
    let maxBoard = totalBoards;
    
    for (let i = bulkStart; i <= bulkEnd; i++) {
      const pid = `player${i}`;
      const res = await fetch(`/api/events/${eventId}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: pid, points: Number(bulkPoints) }),
      });
      const data = await res.json();
      const status = data.status || "error";
      results.push(`${pid}: ${status}`);
      if (data.boardNumber && data.boardNumber > maxBoard) {
        maxBoard = data.boardNumber;
      }
    }
    
    setTotalBoards(maxBoard);
    const summary = results.slice(0, 3).join(", ") + (results.length > 3 ? `... (${results.length} total)` : "");
    setMessage(`Bulk complete: ${summary}`);
    fetchLeaderboard();
  };

  const fetchLeaderboard = async () => {
    const res = await fetch(`/api/events/${eventId}/leaderboards/${boardNumber}`);
    const data = await res.json();
    setLeaderboard(data);
  };

  const goToBoard = (newBoard: number) => {
    if (newBoard < 1) return;
    if (newBoard > totalBoards) return;
    setBoardNumber(newBoard);
    // Auto-fetch after board change
    setTimeout(() => {
      fetch(`/api/events/${eventId}/leaderboards/${newBoard}`)
        .then((res) => res.json())
        .then((data) => setLeaderboard(data));
    }, 0);
  };

  const handleCloseEvent = async () => {
    const res = await fetch(`/api/events/${eventId}/close`, { method: "POST" });
    const data = await res.json();
    setMessage(`Event ${data.status}`);
    
    fetch(`/api/events/${eventId}`)
      .then((res) => res.json())
      .then((data) => setEvent(data));
  };

 const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    if (!eventId || !initialLoad) return;

    const fetchOnInitialLoad = async () => {
      const res = await fetch(`/api/events/${eventId}/leaderboards/${boardNumber}`);
      const data = await res.json();
      setLeaderboard(data);
      setInitialLoad(false);
    };

    fetchOnInitialLoad();
  }, [eventId, boardNumber, initialLoad]);


  if (!event) return <div style={{ padding: "40px", color: "#1a1a1a" }}>Loading...</div>;

  return (
    <div style={{ padding: "40px", fontFamily: "Arial, sans-serif", maxWidth: "900px", margin: "0 auto", backgroundColor: "#ffffff", minHeight: "100vh", color: "#1a1a1a" }}>
      <h1 style={{ fontSize: "28px", marginBottom: "10px", color: "#1a1a1a" }}>{event.name}</h1>
      <p style={{ color: "#4b5563", marginBottom: "20px" }}>
        Status: <strong style={{ color: event.status === "active" ? "#059669" : event.status === "closed" ? "#dc2626" : "#d97706" }}>{event.status}</strong> | Min Score: {event.minScoreToQualify} | Qualified: {event.qualifiedCount} | Boards: {totalBoards}
      </p>

      {message && (
        <div style={{ padding: "12px", backgroundColor: "#dbeafe", borderRadius: "6px", marginBottom: "20px", color: "#1e40af", fontWeight: "bold" }}>
          {message}
        </div>
      )}

      {event?.status !== "closed" && (
        <>
          {/* Single Player */}
          <div style={{ marginBottom: "20px", padding: "20px", border: "1px solid #d1d5db", borderRadius: "8px", backgroundColor: "#f9fafb" }}>
            <h3 style={{ marginTop: 0, color: "#1a1a1a" }}>Record Single Action</h3>
            
            <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
              <input
                type="text"
                placeholder="Player ID"
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", flex: 1, backgroundColor: "#ffffff", color: "#1a1a1a" }}
              />
            </div>
            
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ color: "#374151", fontWeight: "bold" }}>Action:</span>
              <button
                onClick={() => { setPoints(5); }}
                style={{ padding: "8px 16px", fontSize: "14px", cursor: "pointer", backgroundColor: points === 5 ? "#2563eb" : "#e5e7eb", color: points === 5 ? "#ffffff" : "#374151", border: "none", borderRadius: "6px", fontWeight: "bold" }}
              >
                Spin (5 pts)
              </button>
              <button
                onClick={() => { setPoints(2.5); }}
                style={{ padding: "8px 16px", fontSize: "14px", cursor: "pointer", backgroundColor: points === 2.5 ? "#2563eb" : "#e5e7eb", color: points === 2.5 ? "#ffffff" : "#374151", border: "none", borderRadius: "6px", fontWeight: "bold" }}
              >
                Jump (2.5 pts)
              </button>
              <button
                onClick={() => { setPoints(7.5); }}
                style={{ padding: "8px 16px", fontSize: "14px", cursor: "pointer", backgroundColor: points === 7.5 ? "#2563eb" : "#e5e7eb", color: points === 7.5 ? "#ffffff" : "#374151", border: "none", borderRadius: "6px", fontWeight: "bold" }}
              >
                Dance (7.5 pts)
              </button>
              <span style={{ color: "#374151", fontWeight: "bold", marginLeft: "10px" }}>Custom:</span>
              <input
                type="number"
                placeholder="Points"
                value={points || ""}
                onChange={(e) => setPoints(Number(e.target.value))}
                style={{ padding: "8px", fontSize: "14px", borderRadius: "4px", border: "1px solid #9ca3af", width: "80px", backgroundColor: "#ffffff", color: "#1a1a1a" }}
              />
              <button
                onClick={handleRecordAction}
                disabled={!playerId || !points}
                style={{ padding: "10px 20px", fontSize: "16px", cursor: !playerId || !points ? "not-allowed" : "pointer", backgroundColor: !playerId || !points ? "#d1d5db" : "#2563eb", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold", marginLeft: "auto" }}
              >
                Submit
              </button>
            </div>
          </div>

          {/* Bulk Players */}
          <div style={{ marginBottom: "30px", padding: "20px", border: "1px solid #d1d5db", borderRadius: "8px", backgroundColor: "#f9fafb" }}>
            <h3 style={{ marginTop: 0, color: "#1a1a1a" }}>Bulk Create Players</h3>
            <p style={{ color: "#6b7280", fontSize: "14px", marginTop: "0", marginBottom: "15px" }}>
              Creates player1 through playerN with the same points
            </p>
            
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ color: "#374151", fontWeight: "bold" }}>From:</span>
              <input
                type="number"
                value={bulkStart}
                onChange={(e) => setBulkStart(Number(e.target.value))}
                style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", width: "70px", backgroundColor: "#ffffff", color: "#1a1a1a" }}
              />
              <span style={{ color: "#374151", fontWeight: "bold" }}>To:</span>
              <input
                type="number"
                value={bulkEnd}
                onChange={(e) => setBulkEnd(Number(e.target.value))}
                style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", width: "70px", backgroundColor: "#ffffff", color: "#1a1a1a" }}
              />
              <span style={{ color: "#374151", fontWeight: "bold" }}>Points:</span>
              <input
                type="number"
                value={bulkPoints}
                onChange={(e) => setBulkPoints(Number(e.target.value))}
                style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #9ca3af", width: "80px", backgroundColor: "#ffffff", color: "#1a1a1a" }}
              />
              <button
                onClick={handleBulkCreate}
                style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer", backgroundColor: "#7c3aed", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}
              >
                Bulk Submit
              </button>
            </div>
          </div>
        </>
      )}

      <div style={{ marginBottom: "30px", padding: "20px", border: "1px solid #d1d5db", borderRadius: "8px", backgroundColor: "#f9fafb" }}>
        <h3 style={{ marginTop: 0, color: "#1a1a1a" }}>Leaderboard</h3>
        
        <div style={{ display: "flex", gap: "10px", marginBottom: "15px", alignItems: "center" }}>
          <button
            onClick={() => goToBoard(boardNumber - 1)}
            disabled={boardNumber <= 1}
            style={{ padding: "10px 16px", fontSize: "16px", cursor: boardNumber <= 1 ? "not-allowed" : "pointer", backgroundColor: boardNumber <= 1 ? "#d1d5db" : "#6b7280", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}
          >
            ← Prev
          </button>
          
          <span style={{ fontSize: "18px", fontWeight: "bold", color: "#1a1a1a", minWidth: "100px", textAlign: "center" }}>
            Board {boardNumber} / {totalBoards}
          </span>
          
          <button
            onClick={() => goToBoard(boardNumber + 1)}
            disabled={boardNumber >= totalBoards}
            style={{ padding: "10px 16px", fontSize: "16px", cursor: boardNumber >= totalBoards ? "not-allowed" : "pointer", backgroundColor: boardNumber >= totalBoards ? "#d1d5db" : "#6b7280", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}
          >
            Next →
          </button>
          
          <button
            onClick={fetchLeaderboard}
            style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer", backgroundColor: "#059669", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold", marginLeft: "10px" }}
          >
            Refresh
          </button>
        </div>

        {leaderboard && (
          <table style={{ width: "100%", borderCollapse: "collapse", backgroundColor: "#ffffff" }}>
            <thead>
              <tr style={{ backgroundColor: "#e5e7eb" }}>
                <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #d1d5db", color: "#374151" }}>Rank</th>
                <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #d1d5db", color: "#374151" }}>Player</th>
                <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #d1d5db", color: "#374151" }}>Score</th>
                <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #d1d5db", color: "#374151" }}>Reward</th>
              </tr>
            </thead>
          <tbody>
            {leaderboard?.players?.length > 0 ? (
              leaderboard.players.map((player: any) => (
                <tr key={player.playerId}>
                  <td style={{ padding: "12px", borderBottom: "1px solid #e5e7eb", color: "#1a1a1a" }}>{player.rank}</td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #e5e7eb", color: "#1a1a1a", fontWeight: "bold" }}>{player.playerId}</td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #e5e7eb", color: "#1a1a1a" }}>{player.score}</td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #e5e7eb", color: "#1a1a1a" }}>{player.rewardTier || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ padding: "40px", textAlign: "center", color: "#6b7280", fontSize: "16px" }}>
                  <div>No players on this board yet.</div>
                  <div style={{ fontSize: "14px", marginTop: "5px" }}>Record actions to fill the leaderboard!</div>
                </td>
              </tr>
            )}
          </tbody>  
          </table>
        )}
      </div>

      {event?.status !== "closed" && (
        <button
          onClick={handleCloseEvent}
          style={{ padding: "12px 24px", fontSize: "16px", cursor: "pointer", backgroundColor: "#dc2626", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: "bold" }}
        >
          Close Event
        </button>
      )}
    </div>
  );
};

export default EventDashboard;
