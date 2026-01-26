const express = require("express");
const multer = require("multer");
const { Resend } = require("resend");
const validator = require("validator");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });
const resend = new Resend(process.env.RESEND_API_KEY);



// List of all possible file fields
const fileFields = [
  { name: "state_license" },
  { name: "irs_letter" },
  { name: "w9_form" },
  { name: "bank_statement" },
  { name: "void_check" },
  { name: "accreditation_letter" },
  { name: "malpractice_pli_coi" },
  { name: "owner_driving_license" },
  { name: "resume_cv" }
];

router.post("/", upload.fields(fileFields), async (req, res) => {
  try {
    const {
      full_name,
      email_address,
      ssn_last_4,
      date_of_birth,
      percentage_of_ownership,
      nppes_username,
      nppes_password,
      speciality,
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

    // ✅ Basic validation
    if (!full_name || !email_address) {
      return res.status(400).json({ success: false, error: "Required fields missing" });
    }

    if (!validator.isEmail(email_address)) {
      return res.status(400).json({ success: false, error: "Invalid email address." });
    }

    if (!email_address.toLowerCase().endsWith("@gmail.com")) {
      return res.status(400).json({ success: false, error: "Only Gmail accounts are allowed." });
    }

    const safe = (val) => val ? validator.escape(val.toString()) : "";

    // Map uploaded files
    const attachments = Object.values(req.files || {}).flat().map(file => ({
      filename: file.originalname,
      type: file.mimetype, // Add MIME type
      content: file.buffer.toString("base64"),
    }));


    // Build HTML body
    let html = `
      <div style="font-family: Arial, sans-serif; padding: 15px; line-height: 1.6;">
        <h2>New Message from Your Website Visitor</h2>
        <p><b>Full Name:</b> ${safe(full_name)}</p>
        <p><b>Email Address:</b> ${safe(email_address)}</p>
        <p><b>SSN (Last 4):</b> ${safe(ssn_last_4)}</p>
        <p><b>Date of Birth:</b> ${safe(date_of_birth)}</p>
        <p><b>Percentage of Ownership:</b> ${safe(percentage_of_ownership)}</p>
        <p><b>NPPES username:</b> ${safe(nppes_username)}</p>
        <p><b>NPPES password:</b> ${safe(nppes_password)}</p>
        <p><b>Speciality:</b> ${safe(speciality)}</p>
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

        <h3>Uploaded Documents:</h3>
        <ul>
          ${attachments.length > 0 ? attachments.map(a => `<li>${a.filename}</li>`).join('') : '<li>None</li>'}
        </ul>
        <br/>
        <small style="color:#777;">This message was sent from Medjaaf website Form 3.</small>
      </div>
    `;

    // Send via Resend
    const response = await resend.emails.send({
      from: "Medjaaf <no-reply@medjaafsolutions.com>",
      to: "Medjaafsolutions@gmail.com",
      replyTo: email_address,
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
