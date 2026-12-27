
import { useState } from "react";
import "./Profile.css";

const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function Profile() {
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const [email, setEmail] = useState(
    localStorage.getItem("email") || ""
  );

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/profile/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ username, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || data.detail || "Profile update failed!");
        return;
      }

      localStorage.setItem("username", data.username);
      localStorage.setItem("email", data.email);

      setUsername(data.username);
      setEmail(data.email);
      setEditing(false);

      window.dispatchEvent(new Event("authChanged"));
      alert("Profile updated successfully!");

    } catch (error) {
      console.error("Profile Update Error:", error);
      alert("Unable to connect to Django server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1>My Profile</h1>

        {!editing ? (
          <>
            <h2>Welcome, {username}!</h2>

            <div className="profile-info">
              <p>Email: {email}</p>
              <p>Account Type: Customer</p>
            </div>

            <button onClick={() => setEditing(true)}>
              Edit Profile
            </button>
          </>
        ) : (
          <>
            <h2>Edit Your Profile</h2>

            <form onSubmit={handleSave}>
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setUsername(localStorage.getItem("username") || "");
                  setEmail(localStorage.getItem("email") || "");
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
