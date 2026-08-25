import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { publishMessage } from "../api/messages";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [skillFilter, setSkillFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [languageFilter, setLanguageFilter] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const loadUsers = async (skill = "", location = locationFilter, language = languageFilter) => {
    const { data } = await api.get("/users", {
      params: { ...(skill ? { skill } : {}), ...(location ? { location } : {}), ...(language ? { language } : {}) },
    });
    setUsers(data);
  };

  const loadRequests = async () => {
    const { data } = await api.get("/requests");
    setRequests(data);
  };

  useEffect(() => {
    loadUsers();
    loadRequests();
  }, []);

  const sendRequest = async (receiverId) => {
    setMsg("");
    try {
      await api.post("/requests", { receiverId });
      setMsg("✅ Request sent!");
      publishMessage("Request sent successfully", "success");
      loadRequests();
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not send request");
      publishMessage(err.response?.data?.message || "Could not send request", "error");
    }
  };

  const requestExists = (id) =>
    requests.some(
      (request) =>
        String(request.receiver?._id || request.receiver) === String(id) ||
        String(request.sender?._id || request.sender) === String(id)
    );

  const sentUserIds = new Set(
    requests
      .filter((request) => String(request.sender?._id) === String(user?._id))
      .map((request) => String(request.receiver?._id))
  );
  const suggestedUsers = users.filter((candidate) => !sentUserIds.has(String(candidate._id)));

  return (
    <div>
      {/* ---------- Suggested people ---------- */}
      <h2>Suggested People</h2>
      <p className="muted suggestion-intro">
        Demo users suggested for you. Use search only when you want to narrow the list.
      </p>
      <div className="filter-bar">
        <input
          placeholder="Filter by skill (e.g. Java)"
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
        />
        <input
          placeholder="Location"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
        />
        <input
          placeholder="Language"
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
        />
        <button onClick={() => loadUsers(skillFilter)}>Search</button>
        <button
          className="ghost"
          onClick={() => {
            setSkillFilter("");
            setLocationFilter("");
            setLanguageFilter("");
            loadUsers();
          }}
        >
          Reset
        </button>
      </div>

      {msg && <p className="info">{msg}</p>}

      <div className="grid">
        {suggestedUsers.map((u) => (
          <div className="card" key={u._id}>
            <h3>{u.name}</h3>
            {u.bio && <p className="muted">{u.bio}</p>}
            <p>
              <b>Teaches:</b> {u.skills?.join(", ") || "—"}
            </p>
            <p>
              <b>Wants:</b> {u.wantToLearn?.join(", ") || "—"}
            </p>
            <div className="row">
              <button disabled={requestExists(u._id)} onClick={() => sendRequest(u._id)}>
                {requestExists(u._id) ? "Request Sent" : "Send Request"}
              </button>
              <button className="ghost" onClick={() => navigate(`/chat/${u._id}`)}>
                Chat
              </button>
            </div>
          </div>
        ))}
        {suggestedUsers.length === 0 && <p>No new people to show.</p>}
      </div>
    </div>
  );
};

export default Dashboard;
