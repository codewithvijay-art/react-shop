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
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initial = username
    ? username.charAt(0).toUpperCase()
    : "U";

  async function handleSave(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/profile/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ username, email }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          data.error ||
          data.detail ||
          "Profile update failed. Please try again."
        );
        return;
      }

      localStorage.setItem("username", data.username);
      localStorage.setItem("email", data.email);

      setUsername(data.username);
      setEmail(data.email);

      setEditing(false);
      setSuccess("Your profile has been updated successfully!");

      window.dispatchEvent(new Event("authChanged"));

    } catch (error) {
      console.error("Profile Update Error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function cancelEditing() {
    setUsername(localStorage.getItem("username") || "");
    setEmail(localStorage.getItem("email") || "");
    setEditing(false);
    setError("");
    setSuccess("");
  }

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>Manage your personal information and account details.</p>
      </div>

      <div className="profile-card">

        {/* PROFILE HEADER */}
        <div className="profile-header">

          <div className="profile-avatar">
            {initial}
          </div>

          <div className="profile-welcome">
            <span className="profile-label">CUSTOMER ACCOUNT</span>

            <h2>Welcome, {username}!</h2>

            <p>{email}</p>
          </div>

          <span className="profile-status">
            Active Account
          </span>

        </div>

        <div className="profile-divider"></div>

        {/* SUCCESS AND ERROR MESSAGES */}
        {success && (
          <div className="profile-success">
            ✓ {success}
          </div>
        )}

        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}

        {!editing ? (

          /* PROFILE INFORMATION */
          <div className="profile-details">

            <div className="profile-section-title">
              <h3>Personal Information</h3>
              <p>Your registered account information.</p>
            </div>

            <div className="profile-info-grid">

              <div className="profile-info-box">
                <span>Username</span>
                <strong>{username}</strong>
              </div>

              <div className="profile-info-box">
                <span>Email Address</span>
                <strong>{email}</strong>
              </div>

              <div className="profile-info-box">
                <span>Account Type</span>
                <strong>Customer</strong>
              </div>

              <div className="profile-info-box">
                <span>Account Status</span>
                <strong className="active-text">
                  Active
                </strong>
              </div>

            </div>

            <button
              className="profile-edit-btn"
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
            >
              ✎ Edit Profile
            </button>

          </div>

        ) : (

          /* EDIT PROFILE FORM */
          <div className="profile-details">

            <div className="profile-section-title">
              <h3>Edit Your Profile</h3>
              <p>Update your username and email address.</p>
            </div>

            <form
              className="profile-form"
              onSubmit={handleSave}
            >

              <div className="profile-form-group">
                <label>Username</label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div className="profile-form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="profile-form-actions">

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={cancelEditing}
                  disabled={loading}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        )}

      </div>

      <p className="profile-footer">
        Your ReactShop account information is securely managed.
      </p>

    </div>
  );
}

export default Profile;