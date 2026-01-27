require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// ✅ CORS setup (Important)
app.use(cors({
  origin: "https://medjaafsolutions.com/", // Dev ke liye: "http://localhost:3000"
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple test route
app.get("/", (req, res) => res.send("Backend is running!"));

// ✅ Import your routes
app.use("/send-email/form1", require("./routes/form1"));
app.use("/send-email/form2", require("./routes/form2"));
app.use("/send-email/form3", require("./routes/form3"));

// Server listen
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
