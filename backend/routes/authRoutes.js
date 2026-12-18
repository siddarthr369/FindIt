
const express = require("express");
const router = express.Router();

const {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  resetPassword,
  resendVerificationEmail
} = require("../controllers/authController");

// Registration and email verification
router.post("/register", registerUser);
router.get("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);

// Login
router.post("/login", loginUser);

// Forgot password and reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;
