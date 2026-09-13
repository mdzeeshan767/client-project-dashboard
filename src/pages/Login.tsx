import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setMessage("Logging in...");

    try {
      const data = await loginApi(
        email,
        password
      );

      setMessage("Login successful");

      /* =========================
         ROLE-BASED REDIRECT
      ========================= */

      if (data.user.role === "ADMIN") {
  navigate("/admin");
} else if (data.user.role === "PM") {
  navigate("/pm");
} else if (data.user.role === "DEVELOPER") {
  navigate("/dashboard");
} else {
  navigate("/dashboard");
}
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      setMessage(
        "Invalid email or password"
      );
    }
  };

  return (
    <div>
      <h1>Client Project Dashboard</h1>

      <h2>Login</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value
              )
            }
            placeholder="Enter your email"
            required
          />
        </div>

        <div>
          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit">
          Login
        </button>
      </form>

      {message && (
        <p>{message}</p>
      )}
    </div>
  );
}

export default Login;