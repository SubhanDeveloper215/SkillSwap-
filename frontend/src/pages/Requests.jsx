import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { publishMessage } from "../api/messages";
import { useAuth } from "../context/AuthContext";

const Requests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [review, setReview] = useState({ rating: 5, text: "" });
  const [reviews, setReviews] = useState({ average: 0, reviews: [] });

  const loadRequests = async () => {
    try {
      const { data } = await api.get("/requests");
      setRequests(data);
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not load requests");
      publishMessage(err.response?.data?.message || "Could not load requests", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const respond = async (id, status) => {
    try {
      await api.put(`/requests/${id}`, { status });
      setMsg(`Request ${status}.`);
      publishMessage(`Request ${status}.`, "success");
      loadRequests();
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not update request");
      publishMessage(err.response?.data?.message || "Could not update request", "error");
    }
  };

  const blockUser = async () => {
    await api.post(`/safety/${selectedRequest.otherUser._id}/block`);
    setMsg("User blocked and removed from discovery.");
    publishMessage("User blocked and removed from discovery", "success");
    setSelectedRequest(null);
  };

  const reportUser = async () => {
    const reason = window.prompt("Why are you reporting this user?");
    if (!reason?.trim()) return;
    await api.post(`/safety/${selectedRequest.otherUser._id}/report`, { reason });
    setMsg("Report submitted.");
    publishMessage("Report submitted", "success");
  };

  const selectRequest = async (selection) => {
    setSelectedRequest(selection);
    const { data } = await api.get(`/reviews/${selection.otherUser._id}`);
    setReviews(data);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    await api.post("/reviews", {
      userId: selectedRequest.otherUser._id,
      rating: review.rating,
      text: review.text,
    });
    setReview({ rating: 5, text: "" });
    const { data } = await api.get(`/reviews/${selectedRequest.otherUser._id}`);
    setReviews(data);
    setMsg("Review saved.");
    publishMessage("Review saved", "success");
  };

  if (loading) return <p>Loading request history...</p>;

  return (
    <div>
      <h2>Request History</h2>
      {msg && <p className="info">{msg}</p>}
      {selectedRequest && (
        <div className="card request-details">
          <h3>{selectedRequest.otherUser?.name || "User details"}</h3>
          {selectedRequest.otherUser?.profileImage && (
            <img
              className="avatar"
              src={selectedRequest.otherUser.profileImage}
              alt={selectedRequest.otherUser.name}
            />
          )}
          <p><b>Email:</b> {selectedRequest.otherUser?.email || "-"}</p>
          <p><b>Bio:</b> {selectedRequest.otherUser?.bio || "No bio added."}</p>
          <p>
            <b>Teaches:</b> {selectedRequest.otherUser?.skills?.join(", ") || "-"}
          </p>
          <p>
            <b>Wants to learn:</b> {selectedRequest.otherUser?.wantToLearn?.join(", ") || "-"}
          </p>
          <p>
            <b>Request:</b> {selectedRequest.request.status}
          </p>
          <p><b>Rating:</b> {reviews.average || "No ratings yet"}</p>
          <form className="review-form" onSubmit={submitReview}>
            <select value={review.rating} onChange={(event) => setReview({ ...review, rating: event.target.value })}>
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
            </select>
            <input placeholder="Write a review" value={review.text} onChange={(event) => setReview({ ...review, text: event.target.value })} />
            <button type="submit">Save Review</button>
          </form>
          <div className="row">
            <button className="ghost" onClick={reportUser}>Report</button>
            <button className="ghost" onClick={blockUser}>Block</button>
          </div>
        </div>
      )}
      <div className="card request-history">
        {requests.length === 0 ? (
          <p className="muted">No requests yet.</p>
        ) : (
          requests.map((request) => {
            const isSender = String(request.sender?._id) === String(user?._id);
            const otherUser = isSender ? request.receiver : request.sender;
            const canRespond = !isSender && request.status === "pending";

            return (
              <div
                className="row between request-item"
                key={request._id}
                role="button"
                tabIndex={0}
                onClick={() => selectRequest({ request, otherUser })}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    selectRequest({ request, otherUser });
                  }
                }}
              >
                <span>
                  <b>{otherUser?.name || "Unknown user"}</b>
                  <small className="request-direction">
                    {isSender ? "Request sent" : "Request received"}
                  </small>
                </span>
                <span className="row">
                  <strong className={`request-status ${request.status}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </strong>
                  {canRespond && (
                    <>
                      <button onClick={() => respond(request._id, "accepted")}>Accept</button>
                      <button className="ghost" onClick={() => respond(request._id, "rejected")}>
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    className="ghost"
                    onClick={(event) => {
                      event.stopPropagation();
                      navigate(`/chat/${otherUser?._id}`);
                    }}
                  >
                    Chat
                  </button>
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Requests;
