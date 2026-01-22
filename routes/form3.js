const express = require("express");
const multer = require("multer");
const { Resend } = require("resend");
const validator = require("validator");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
const resend = new Resend(process.env.RESEND_API_KEY);

router.post("/", upload.array("files"), async (req, res) => {
  try {
    // Extract all fields from req.body
    const {
      full_name,
      ssn_last_4,
      date_of_birth,
      percentage_of_ownership,
      nppes_username,
      nppes_password,
      speciality,
      email_address,
      cell_no,
      facility_agency_name,
      tax_id,
      npi_type_1_individual,
      npi_type_2_group,
      primary_service_address,
      pay_to_address,
      mailing_address,
      office_hours_at_location,
      appointment_phone_no,
      fax_no,
      office_email,
      office_manager_contact,
      caqh_logins,
      insurances,
      other_insurances,
    } = req.body;

    // ===============================
    // 1️⃣ Basic validation
    // ===============================
    if (!full_name || !email_address) {
      return res.status(400).json({
        success: false,
        error: "Required fields missing",
      });
    }

    // 🔹 Validate email format
    if (!validator.isEmail(email_address)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email address.",
      });
    }

    // 🔹 Optional: Only allow Gmail addresses
    if (!email_address.toLowerCase().endsWith("@gmail.com")) {
      return res.status(400).json({
        success: false,
        error: "Only Gmail accounts are allowed.",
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
    // 4️⃣ Build HTML body
    // ===============================
    let html = `
       <div style="font-family: Arial, sans-serif; padding: 15px; line-height: 1.6;">
       <h2>New Message from Your Website Visitor</h2>

        <p><b>Full Name:</b> ${safe(full_name)}</p>
        <p><b>SSN (Last 4):</b> ${safe(ssn_last_4)}</p>
        <p><b>Date of Birth:</b> ${safe(date_of_birth)}</p>
        <p><b>Percentage of Ownership:</b> ${safe(percentage_of_ownership)}</p>
        <p><b>NPPES username:</b> ${safe(nppes_username)}</p>
        <p><b>NPPES password:</b> ${safe(nppes_password)}</p>
        <p><b>Speciality:</b> ${safe(speciality)}</p>
        <p><b>Email Address:</b> ${safe(email_address)}</p>
        <p><b>Cell No.:</b> ${safe(cell_no)}</p>
        <p><b>Facility/Agency Name:</b> ${safe(facility_agency_name)}</p>
        <p><b>Tax ID:</b> ${safe(tax_id)}</p>
        <p><b>NPI Type 1 (Individual):</b> ${safe(npi_type_1_individual)}</p>
        <p><b>NPI Type 2 (Group):</b> ${safe(npi_type_2_group)}</p>
        <p><b>Primary Service Address:</b> ${safe(primary_service_address)}</p>
        <p><b>Pay to Address:</b> ${safe(pay_to_address)}</p>
        <p><b>Mailing Address:</b> ${safe(mailing_address)}</p>
        <p><b>Office Hours at location:</b> ${safe(office_hours_at_location)}</p>
        <p><b>Appointment Phone No.:</b> ${safe(appointment_phone_no)}</p>
        <p><b>Fax No.:</b> ${safe(fax_no)}</p>
        <p><b>Office Email:</b> ${safe(office_email)}</p>
        <p><b>Office Manager/Contact:</b> ${safe(office_manager_contact)}</p>
        <p><b>CAQH logins:</b> ${safe(caqh_logins)}</p>

        <p><b>Accepted Insurances:</b> ${safe(insurances)}</p>
        <p><b>Other Insurances:</b> ${safe(other_insurances)}</p>

        <h3>Uploaded Documents (if any):</h3>
        <ul>
          ${attachments.length > 0
        ? attachments.map(att => `<li>${att.filename}</li>`).join('')
        : '<li>None</li>'
      }
        </ul>
        <br/>
        <small style="color:#777;">This message was sent from Medjaaf website Form 3.</small>
      </div>
    `;

    // ===============================
    // 5️⃣ Send email via Resend
    // ===============================
    const response = await resend.emails.send({
      from: "Medjaaf <no-reply@medjaafsolutions.com>", // Verified domain
      to: "Medjaafsolutions@gmail.com",                // Admin inbox
      replyTo: email_address,                        // Reply goes to user
      subject: ` ${safe(full_name)}`,
      html,
      attachments,
    });

    console.log("Resend Form3 response:", response);

    res.json({ success: true, message: "Form 3 email sent successfully!" });

  } catch (err) {
    console.error("Form3 email error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
