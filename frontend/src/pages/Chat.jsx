import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Chat = () => {
  const { userId } = useParams(); // the person we're chatting with
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const bottomRef = useRef(null);
  const prevCountRef = useRef(0); // how many messages we had last render

  const loadMessages = async () => {
    const { data } = await api.get(`/chat/${userId}`);
    setMessages(data);
  };

  // Load on mount + poll every 4s for new messages (simple approach).
  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 4000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Auto-scroll only when the message COUNT grows (a new message arrived),
  // not on every 4s poll — otherwise the view snaps down while reading history.
  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevCountRef.current = messages.length;
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.post("/chat", { receiverId: userId, message: text });
    setText("");
    setSuggestion("");
    loadMessages();
  };

  // Ask the backend AI to improve the current draft.
  const improve = async () => {
    if (!text.trim()) return;
    setLoadingAI(true);
    setSuggestion("");
    try {
      const { data } = await api.post("/ai/suggest", { message: text });
      setSuggestion(data.suggestion);
    } catch {
      setSuggestion("");
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="chat-wrap">
      <h2>Chat</h2>

      <div className="chat-box">
        {messages.map((m) => (
          <div
            key={m._id}
            className={`bubble ${
              String(m.sender) === String(user._id) ? "mine" : "theirs"
            }`}
          >
            {m.message}
          </div>
        ))}
        {messages.length === 0 && <p className="muted">No messages yet. Say hi! 👋</p>}
        <div ref={bottomRef} />
      </div>

      {suggestion && (
        <div className="suggestion">
          ✨ <b>AI suggestion:</b> {suggestion}
          <button
            type="button"
            onClick={() => {
              setText(suggestion);
              setSuggestion("");
            }}
          >
            Use
          </button>
        </div>
      )}

      <form className="chat-input" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="button" className="ghost" onClick={improve} disabled={loadingAI}>
          {loadingAI ? "..." : "✨ Improve"}
        </button>
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default Chat;
