
import React, { useEffect, useState, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Verifying your email...");
  const [success, setSuccess] = useState(false);
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (verificationStarted.current) return;

    verificationStarted.current = true;

    const token = searchParams.get("token");

    if (!token) {
      setMessage("Verification link is invalid.");
      return;
    }

    const verifyEmail = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/auth/verify-email?token=${encodeURIComponent(token)}`
        );

        const data = await response.json();

        setMessage(data.message);
        setSuccess(data.success);
      } catch (error) {
        setMessage("Unable to verify email. Please try again.");
      }
    };

    verifyEmail();
  }, [searchParams]);

  return (
    <div className="auth-page">
      <div className="login-card">
        <h2>Email Verification</h2>

        <p className={success ? "success-message" : "error-message"}>
          {message}
        </p>

        {success && (
          <Link to="/login" className="auth-submit-button">
            Go to Login
          </Link>
        )}

        {!success && (
          <Link to="/register">
            Back to Registration
          </Link>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
