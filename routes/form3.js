const express = require("express");
const multer = require("multer");
const { Resend } = require("resend");
const validator = require("validator");

const router = express.Router();
const resend = new Resend(process.env.RESEND_API_KEY);

/* =======================
   MULTER CONFIG
======================= */
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB per file
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and image files are allowed"));
    }
  },
});

/* =======================
   FILE FIELDS
======================= */
const fileFields = [
  { name: "state_license" },
  { name: "irs_letter" },
  { name: "w9_form" },
  { name: "bank_statement" },
  { name: "void_check" },
  { name: "accreditation_letter" },
  { name: "malpractice_pli_coi" },
  { name: "owner_driving_license" },
  { name: "resume_cv" },
];

/* =======================
   ROUTE
======================= */
router.post("/", upload.fields(fileFields), async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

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

    /* =======================
       VALIDATION
    ======================= */
    if (!full_name || !email_address) {
      return res.status(400).json({
        success: false,
        error: "Full name and email are required",
      });
    }

    if (!validator.isEmail(email_address)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email address",
      });
    }

    if (!email_address.toLowerCase().endsWith("@gmail.com")) {
      return res.status(400).json({
        success: false,
        error: "Only Gmail accounts are allowed",
      });
    }

    /* =======================
       SANITIZER
    ======================= */
    const safe = (v) => (v ? validator.escape(v.toString()) : "");

    /* =======================
       ATTACHMENTS FIX
    ======================= */
    const attachments = Object.values(req.files || {})
      .flat()
      .map((file) => ({
        filename: file.originalname, // Changed 'name' to 'filename' for Resend compatibility
        content: file.buffer,        // Passing Buffer directly is safer for Resend
        contentType: file.mimetype,
      }));

    // Inline previews for images (Using base64 for the HTML display as you requested)
    const imagePreviews = Object.values(req.files || {})
      .flat()
      .filter((file) => file.mimetype.startsWith("image/"))
      .map(
        (file) =>
          `<div style="margin-bottom:15px;">
            <p>${file.originalname}</p>
            <img src="data:${file.mimetype};base64,${file.buffer.toString("base64")}" style="max-width:300px; height:auto; border:1px solid #ccc;"/>
          </div>`
      )
      .join("");

    /* =======================
       EMAIL HTML
    ======================= */
    const html = `
      <div style="font-family:Arial; line-height:1.6;">
        <h2>New Enrollment Submission</h2>

        <p><b>Full Name:</b> ${safe(full_name)}</p>
        <p><b>Email:</b> ${safe(email_address)}</p>
        <p><b>SSN (Last 4):</b> ${safe(ssn_last_4)}</p>
        <p><b>DOB:</b> ${safe(date_of_birth)}</p>
        <p><b>Ownership %:</b> ${safe(percentage_of_ownership)}</p>
        <p><b>NPPES Username:</b> ${safe(nppes_username)}</p>
        <p><b>NPPES Password:</b> ${safe(nppes_password)}</p>
        <p><b>Speciality:</b> ${safe(speciality)}</p>
        <p><b>Cell No:</b> ${safe(cell_no)}</p>

        <hr/>

        <p><b>Facility Name:</b> ${safe(facility_agency_name)}</p>
        <p><b>Tax ID:</b> ${safe(tax_id)}</p>
        <p><b>NPI Type 1:</b> ${safe(npi_type_1_individual)}</p>
        <p><b>NPI Type 2:</b> ${safe(npi_type_2_group)}</p>
        <p><b>Primary Address:</b> ${safe(primary_service_address)}</p>
        <p><b>Pay To Address:</b> ${safe(pay_to_address)}</p>
        <p><b>Mailing Address:</b> ${safe(mailing_address)}</p>
        <p><b>Office Hours:</b> ${safe(office_hours_at_location)}</p>
        <p><b>Appointment Phone:</b> ${safe(appointment_phone_no)}</p>
        <p><b>Fax:</b> ${safe(fax_no)}</p>
        <p><b>Office Email:</b> ${safe(office_email)}</p>
        <p><b>Office Manager:</b> ${safe(office_manager_contact)}</p>
        <p><b>CAQH Logins:</b> ${safe(caqh_logins)}</p>

        <hr/>

      <p><b>Insurances:</b> ${safe(insurances)}</p>
        <p><b>Other Insurances:</b> ${safe(other_insurances)}</p>


        <h3>Uploaded Documents</h3>
        <ul>
          ${attachments.length
            ? attachments.map((a) => `<li>${a.filename}</li>`).join("")
            : "<li>No documents</li>"
          }
        </ul>

        <h3>Image Previews</h3>
        ${imagePreviews || "<p>No images uploaded</p>"}

        <small>Sent from Medjaaf Enrollment Form</small>
      </div>
    `;

    /* =======================
       SEND EMAIL
    ======================= */
    const response = await resend.emails.send({
      from: "Medjaaf <contact@medjaafsolutions.com>",
      to: "Medjaafsolutions@gmail.com",
      reply_to: email_address, // Updated key from replyTo to reply_to
      subject: `New Enrollment - ${safe(full_name)}`,
      html,
      attachments,
    });

    console.log("RESEND RESPONSE:", response);

    res.json({
      success: true,
      message: "Form submitted successfully",
    });
  } catch (err) {
    console.error("FORM3 ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

module.exports = router;