const express = require("express");
const { Resend } = require("resend");
const router = express.Router();
const validator = require("validator"); // npm install validator

// Resend Initialization
const resend = new Resend(process.env.RESEND_API_KEY);

router.post("/", async (req, res) => {
  try {
    let { name, email, subject, message } = req.body;

    // 🔹 Basic Validation
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: "Name, email and message are required." });
    }

    // 🔹 Validate email format
    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, error: "Invalid email address." });
    }

    // 🔹 Optional: Only allow Gmail addresses (registered emails)
    if (!email.endsWith("@gmail.com")) {
      return res.status(400).json({ success: false, error: "Only Gmail accounts are allowed." });
    }

    // 🔹 Sanitize input to prevent XSS
    name = validator.escape(name);
    subject = subject ? validator.escape(subject) : "No Subject";
    message = validator.escape(message);

    // 🔹 HTML content with user's name at top
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 15px; line-height: 1.6;">
       <h2>New Message from Your Website Visitor</h2>
        <p><b>From:</b> ${name} &lt;${email}&gt;</p>
        <p><b>Subject:</b> ${subject}</p>
        <p><b>Message:</b><br>${message}</p>
      </div>
    `;

    // 🔹 Send Email via Resend
    const response = await resend.emails.send({
      from: "Medjaaf <no-reply@medjaafsolutions.com>", // Verified domain
      to: "Medjaafsolutions@gmail.com",               // Your inbox
      replyTo: email,                                // Reply goes to user
      subject: `${name} sent you a message: ${subject}`, // User name in subject
      html: htmlContent,
    });

    console.log("Resend response:", response);
    res.json({ success: true, message: "Email sent successfully!" });

  } catch (err) {
    console.error("Email sending failed:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
