import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { publishMessage } from "../api/messages";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    skills: "",
    wantToLearn: "",
    bio: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // Turn the comma-separated text fields into arrays for the API.
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        bio: form.bio,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        wantToLearn: form.wantToLearn.split(",").map((s) => s.trim()).filter(Boolean),
      };
      await register(payload);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      publishMessage(err.response?.data?.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Create your account</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full name" value={form.name} onChange={onChange} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
        <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={onChange} required />
        <input name="skills" placeholder="Skills you can teach (comma separated)" value={form.skills} onChange={onChange} />
        <input name="wantToLearn" placeholder="Skills you want to learn (comma separated)" value={form.wantToLearn} onChange={onChange} />
        <textarea name="bio" placeholder="Short bio" value={form.bio} onChange={onChange} />
        <button className="auth-submit" disabled={loading}>{loading ? "..." : "Register"}</button>
      </form>
      <p>
        Already have an account? <Link className="auth-link-button" to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
