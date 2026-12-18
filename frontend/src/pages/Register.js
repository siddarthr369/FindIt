
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setEmailSent(false);

    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            full_name: fullName,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setEmailSent(true);
        setMessage(
          "Verification link sent! Please check your email and verify your account before logging in."
        );
      } else {
        setMessage(data.message || "Registration failed.");
      }

    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Cannot connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Resend verification email
  const handleResendVerification = async () => {
    if (loading || cooldown > 0) return;

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "http://localhost:5000/api/auth/resend-verification",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      setMessage(data.message);

      if (response.ok && data.success) {
        setCooldown(60);
      } else if (response.status === 429) {
        setCooldown(data.remaining || 60);
      }

    } catch (error) {
      console.error("Resend error:", error);
      setMessage("Unable to resend verification email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-card">

        <h2>Create Account</h2>
        <p>Join the FindIt community</p>

        {!emailSent ? (
          <form onSubmit={handleRegister}>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength="8"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label>Confirm Password</label>
            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength="8"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Sending Verification..." : "Create Account"}
            </button>

          </form>
        ) : (
          <div className="email-verification-message">

            <h3>Check Your Email!</h3>

            <p>{message}</p>

            <p>
              Registered email: <strong>{email}</strong>
            </p>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading || cooldown > 0}
            >
              {loading
                ? "Sending..."
                : cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend Verification Email"}
            </button>

            <br />

            <Link to="/login">Go to Login</Link>

          </div>
        )}

        {!emailSent && (
          <p className="auth-footer">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        )}

      </div>
    </div>
  );
}

export default Register;
