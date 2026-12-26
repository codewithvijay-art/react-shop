
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Login failed!");
        return;
      }

      // Save authentication token
      localStorage.setItem("token", data.token);

      // Save user details
      localStorage.setItem("username", data.username);
      localStorage.setItem("email", data.email);

      // Save admin status
      localStorage.setItem("is_staff", data.is_staff);

      // Notify Navbar immediately
      window.dispatchEvent(new Event("authChanged"));

      // Redirect to Home page
      // Redirect based on user role
      if (data.is_staff === true) {
          navigate("/admin-dashboard");
      } else {
             navigate("/");
      }

    } catch (error) {
      console.error("Login Error:", error);
      alert("Unable to connect to Django server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>Login</h1>

        <p className="subtitle">
          Welcome back! Login to your account.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="register-link">
            New to ReactShop?{" "}
            <span onClick={() => navigate("/register")}>
              Create Account
            </span>
          </p>

        </form>

      </div>
    </div>
  );
}

export default Login;
