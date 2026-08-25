import { useState } from "react";
import api from "../api/axios";
import { publishMessage } from "../api/messages";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    profileImage: user?.profileImage || "",
    skills: (user?.skills || []).join(", "),
    wantToLearn: (user?.wantToLearn || []).join(", "),
    location: user?.location || "",
    languages: (user?.languages || []).join(", "),
    availability: (user?.availability || []).join(", "),
    teachingExperience: user?.teachingExperience || "",
    portfolioLinks: (user?.portfolioLinks || []).join(", "),
    certificates: (user?.certificates || []).join(", "),
  });
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const payload = {
        name: form.name,
        bio: form.bio,
        profileImage: form.profileImage,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        wantToLearn: form.wantToLearn.split(",").map((s) => s.trim()).filter(Boolean),
        location: form.location,
        languages: form.languages.split(",").map((s) => s.trim()).filter(Boolean),
        availability: form.availability.split(",").map((s) => s.trim()).filter(Boolean),
        teachingExperience: form.teachingExperience,
        portfolioLinks: form.portfolioLinks.split(",").map((s) => s.trim()).filter(Boolean),
        certificates: form.certificates.split(",").map((s) => s.trim()).filter(Boolean),
      };
      const { data } = await api.put("/users/profile", payload);
      updateUser(data); // keep the cached user in sync
      setMsg("✅ Profile updated!");
      publishMessage("Profile updated successfully", "success");
    } catch (err) {
      setMsg(err.response?.data?.message || "Update failed");
      publishMessage(err.response?.data?.message || "Update failed", "error");
    }
  };

  return (
    <div className="card form-card">
      <h2>My Profile</h2>
      {form.profileImage && (
        <img className="avatar" src={form.profileImage} alt="avatar" />
      )}
      {msg && <p className="info">{msg}</p>}
      <form onSubmit={save}>
        <input name="name" placeholder="Name" value={form.name} onChange={onChange} />
        <input name="profileImage" placeholder="Profile image URL" value={form.profileImage} onChange={onChange} />
        <input name="skills" placeholder="Skills you teach (comma separated)" value={form.skills} onChange={onChange} />
        <input name="wantToLearn" placeholder="Skills you want (comma separated)" value={form.wantToLearn} onChange={onChange} />
        <input name="location" placeholder="Location" value={form.location} onChange={onChange} />
        <input name="languages" placeholder="Languages (comma separated)" value={form.languages} onChange={onChange} />
        <input name="availability" placeholder="Availability (e.g. Weekends, Evenings)" value={form.availability} onChange={onChange} />
        <input name="teachingExperience" placeholder="Teaching experience" value={form.teachingExperience} onChange={onChange} />
        <input name="portfolioLinks" placeholder="Portfolio links (comma separated)" value={form.portfolioLinks} onChange={onChange} />
        <input name="certificates" placeholder="Certificates (comma separated)" value={form.certificates} onChange={onChange} />
        <textarea name="bio" placeholder="Bio" value={form.bio} onChange={onChange} />
        <p className="muted">Profile completion: {user?.profileCompletion || 0}%</p>
        <button>Save</button>
      </form>
    </div>
  );
};

export default Profile;
