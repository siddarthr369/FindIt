
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const {
  generateToken,
  hashToken
} = require("../utils/token");
const { sendEmail } = require("../config/mailer");

// Frontend URL
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// User Registration
const registerUser = async (req, res) => {
  try {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existingUser] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const token = generateToken();
    const tokenHash = hashToken(token);

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.query(
      `INSERT INTO pending_users
       (full_name, email, password, token_hash, expires_at)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       full_name = VALUES(full_name),
       password = VALUES(password),
       token_hash = VALUES(token_hash),
       expires_at = VALUES(expires_at)`,
      [full_name.trim(), normalizedEmail, hashedPassword, tokenHash, expiresAt]
    );

    const verificationLink =
      `${FRONTEND_URL}/verify-email?token=${token}`;

    try {
      await sendEmail(
        normalizedEmail,
        "Verify your FindIt account",
        `<h2>Welcome to FindIt!</h2>
         <p>Click the link below to verify your email address.</p>
         <a href="${verificationLink}">Verify My Email</a>
         <p>This link expires in 24 hours.</p>`
      );
    } catch (emailError) {
      await db.query(
        "DELETE FROM pending_users WHERE email = ? AND token_hash = ?",
        [normalizedEmail, tokenHash]
      );
      throw emailError;
    }

    res.status(201).json({
      success: true,
      message: "Verification link sent to your email."
    });

  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not complete registration"
    });
  }
};

// Verify Email
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is missing"
      });
    }

    const tokenHash = hashToken(token);

    const [pendingUsers] = await db.query(
      `SELECT * FROM pending_users
       WHERE token_hash = ? AND expires_at > NOW()`,
      [tokenHash]
    );

    if (pendingUsers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link"
      });
    }

    const user = pendingUsers[0];

    await db.query(
      "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
      [user.full_name, user.email, user.password]
    );

    await db.query(
      "DELETE FROM pending_users WHERE id = ?",
      [user.id]
    );

    res.json({
      success: true,
      message: "Email verified! Your account is ready. Please log in."
    });

  } catch (error) {
    console.error("Email verification error:", error.message);
    res.status(500).json({
      success: false,
      message: "Email verification failed"
    });
  }
};

// User Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password"
      });
    }

    const [users] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = require("jsonwebtoken").sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error during login"
    });
  }
};

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [users] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    // Same response whether the account exists or not.
    if (users.length === 0) {
      return res.json({
        success: true,
        message: "If that email is registered, a reset link will be sent."
      });
    }

    const userId = users[0].id;
    const token = generateToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await db.query(
      "DELETE FROM password_reset_tokens WHERE user_id = ?",
      [userId]
    );

    await db.query(
      `INSERT INTO password_reset_tokens
       (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [userId, tokenHash, expiresAt]
    );

    const resetLink =
      `${FRONTEND_URL}/reset-password?token=${token}`;

    await sendEmail(
      normalizedEmail,
      "Reset your FindIt password",
      `<h2>Password Reset</h2>
       <p>Click below to create a new password.</p>
       <a href="${resetLink}">Reset My Password</a>
       <p>This link expires in one hour. If you did not request this, ignore this email.</p>`
    );

    res.json({
      success: true,
      message: "If that email is registered, a reset link will be sent."
    });

  } catch (error) {
    console.error("Forgot password error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not send password reset email"
    });
  }
};

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const tokenHash = hashToken(token);

    const [records] = await db.query(
      `SELECT * FROM password_reset_tokens
       WHERE token_hash = ? AND used_at IS NULL
       AND expires_at > NOW()`,
      [tokenHash]
    );

    if (records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset link"
      });
    }

    const record = records[0];
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashedPassword, record.user_id]
    );

    await db.query(
      "UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?",
      [record.id]
    );

    res.json({
      success: true,
      message: "Password changed successfully. Please log in."
    });

  } catch (error) {
    console.error("Password reset error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not reset password"
    });
  }
};

// Resend Verification Email

const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [pendingUsers] = await db.query(
      `SELECT id, last_resend_at,
       TIMESTAMPDIFF(SECOND, last_resend_at, NOW()) AS elapsed
       FROM pending_users
       WHERE email = ?`,
      [normalizedEmail]
    );

    if (pendingUsers.length === 0) {
      return res.json({
        success: true,
        message: "If an unverified account exists, a new link will be sent."
      });
    }

    const user = pendingUsers[0];

    // Check 60-second cooldown
    if (
      user.last_resend_at &&
      user.elapsed < 60
    ) {
      const remaining = 60 - user.elapsed;

      return res.status(429).json({
        success: false,
        message: `Please wait ${remaining} seconds before requesting another email.`,
        remaining
      });
    }

    const token = generateToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.query(
      `UPDATE pending_users
       SET token_hash = ?,
           expires_at = ?,
           last_resend_at = NOW()
       WHERE email = ?`,
      [tokenHash, expiresAt, normalizedEmail]
    );

    const verificationLink =
      `${FRONTEND_URL}/verify-email?token=${token}`;

    await sendEmail(
      normalizedEmail,
      "Your new FindIt verification link",
      `<h2>Verify your FindIt account</h2>
       <p>Here is your new verification link.</p>
       <a href="${verificationLink}">Verify My Email</a>
       <p>This link expires in 24 hours.</p>`
    );

    res.json({
      success: true,
      message: "Verification email sent successfully."
    });

  } catch (error) {
    console.error("Resend verification error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to resend verification email."
    });
  }
};



module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  resetPassword,
  resendVerificationEmail
};
