
import "./Login.css";

function Login() {
  function handleSubmit(e) {
    e.preventDefault();
    alert("Login demo successful!");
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
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <button type="submit">
            Login
          </button>

        </form>

      </div>

    </div>
  );
}

export default Login;
