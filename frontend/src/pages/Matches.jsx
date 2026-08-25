import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { publishMessage } from "../api/messages";

const Matches = () => {
  const [data, setData] = useState({ matches: [], aiEnabled: false });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [matchesRes, requestsRes] = await Promise.all([
          api.get("/match"),
          api.get("/requests"),
        ]);
        setData(matchesRes.data);
        setRequests(requestsRes.data);
      } catch (err) {
        setMsg(err.response?.data?.message || "Could not load matches");
        publishMessage(err.response?.data?.message || "Could not load matches", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const sendRequest = async (id) => {
    setMsg("");
    try {
      await api.post("/requests", { receiverId: id });
      setRequests((current) => [...current, { sender: "me", receiver: id, status: "pending" }]);
      setMsg("✅ Request sent!");
      publishMessage("Request sent successfully", "success");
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

  if (loading) return <p>Finding your best matches...</p>;

  return (
    <div>
      <h2>🤖 AI Skill Matches</h2>
      <p className="muted">
        {data.aiEnabled
          ? "Explanations powered by OpenAI."
          : "AI key not set — showing smart local matches (still works!)."}
      </p>
      {msg && <p className="info">{msg}</p>}

      <div className="grid">
        {data.matches.map((m) => (
          <div className="card" key={m._id}>
            <h3>{m.name}</h3>
            <p className="compatibility">{m.compatibility}% compatibility</p>
            <p className="reason">💡 {m.reason}</p>
            <p>
              <b>Teaches:</b> {m.skills?.join(", ") || "—"}
            </p>
            <p>
              <b>Wants:</b> {m.wantToLearn?.join(", ") || "—"}
            </p>
            <div className="row">
              <button disabled={requestExists(m._id)} onClick={() => sendRequest(m._id)}>
                {requestExists(m._id) ? "Request Sent" : "Send Request"}
              </button>
              <button className="ghost" onClick={() => navigate(`/chat/${m._id}`)}>
                Chat
              </button>
            </div>
          </div>
        ))}
        {data.matches.length === 0 && (
          <p>
            No matches yet. Add your <b>skills</b> and <b>want to learn</b> on the
            Profile page, and make sure other users exist.
          </p>
        )}
      </div>
    </div>
  );
};

export default Matches;
