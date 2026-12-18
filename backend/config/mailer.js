
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Check Gmail connection
transporter.verify()
  .then(() => {
    console.log("Gmail SMTP connection successful!");
  })
  .catch((error) => {
    console.error("Gmail SMTP connection failed:", error.message);
  });

const sendEmail = async (to, subject, html) => {
  console.log("Attempting to send email to:", to);

 let result;

try {
  result = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html
  });
} catch (error) {
  console.error("SMTP ERROR:", error);
  throw error;
}

  console.log("Email sending result:", {
    messageId: result.messageId,
    accepted: result.accepted,
    rejected: result.rejected
  });

  return result;
};

module.exports = { sendEmail };
