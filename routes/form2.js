const express = require("express");
const multer = require("multer");
const { Resend } = require("resend");
const validator = require("validator");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
const resend = new Resend(process.env.RESEND_API_KEY);

router.post("/", upload.array("files"), async (req, res) => {
  try {
    const {
      organizationName,
      organizationLocation,
      state,
      organizationWebsite,
      firstName,
      lastName,
      email,
      phone,
      preferredCommunication,
      specialty,
      message
    } = req.body;

    // ===============================
    // 1️⃣ Basic validation
    // ===============================
    if (!firstName || !lastName || !email || !message) {
      return res.status(400).json({
        success: false,
        error: "Required fields missing",
      });
    }

    // 🔹 Validate email format
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email address.",
      });
    }

    // 🔹 Optional: Only allow Gmail addresses (registered emails)
    if (!email.toLowerCase().endsWith("@gmail.com")) {
      return res.status(400).json({
        success: false,
        error: "Only Gmail accounts are allowed.",
      });
    }

    if (organizationWebsite && !validator.isURL(organizationWebsite)) {
      return res.status(400).json({
        success: false,
        error: "Invalid website URL.",
      });
    }

    // ===============================
    // 2️⃣ Sanitize all fields
    // ===============================
    const safe = (val) => val ? validator.escape(val.toString()) : "";

    // ===============================
    // 3️⃣ Map attachments
    // ===============================
    const attachments = (req.files || []).map(file => ({
      filename: file.originalname,
      content: file.buffer.toString("base64"),
    }));

    // ===============================
    // 4️⃣ Send email via Resend
    // ===============================
    const response = await resend.emails.send({
       from: "Medjaaf <no-reply@medjaafsolutions.com>",
      to: "Medjaafsolutions@gmail.com",   
      replyTo: email,
      subject: `${safe(firstName)} ${safe(lastName)} `,
      html: `
         <div style="font-family: Arial, sans-serif; padding: 15px; line-height: 1.6;">
       <h2>New Message from Your Website Visitor</h2>

          <p><b>Organization Name:</b> ${safe(organizationName)}</p>
          <p><b>Organization Location:</b> ${safe(organizationLocation)}</p>
          <p><b>State:</b> ${safe(state)}</p>
          <p><b>Organization Website:</b> 
            <a href="${safe(organizationWebsite)}" target="_blank">${safe(organizationWebsite)}</a>
          </p>

          <hr/>

          <p><b>First Name:</b> ${safe(firstName)}</p>
          <p><b>Last Name:</b> ${safe(lastName)}</p>
          <p><b>Email:</b> ${safe(email)}</p>
          <p><b>Phone:</b> ${safe(phone)}</p>
          <p><b>Preferred Form of Communication:</b> ${safe(preferredCommunication)}</p>
          <p><b>Specialty:</b> ${safe(specialty)}</p>

          <hr/>

          <p><b>How can we help you?</b></p>
          <p>${safe(message)}</p>

          <br/>
          <small style="color:#777;">
            This message was sent from Medjaaf website.
          </small>
        </div>
      `,
      attachments,
    });

    console.log("Resend Form2 response:", response);

    res.json({ success: true, message: "Form 2 email sent successfully!" });

  } catch (err) {
    console.error("Form2 email error:", err);
    res.status(500).json({
      success: false,
      error: "Email sending failed",
    });
  }
});

module.exports = router;
