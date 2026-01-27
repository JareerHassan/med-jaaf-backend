require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

// ✅ CORS setup (Fixed trailing slash issue)
const allowedOrigins = [
  "https://medjaafsolutions.com",
  "http://localhost:3000" // Development
];

app.use(cors({
  origin: function(origin, callback){
    if(!origin) return callback(null, true); // allow non-browser requests like Postman
    if(allowedOrigins.includes(origin)){
      return callback(null, true);
    } else {
      return callback(new Error("CORS policy: Origin not allowed"));
    }
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple test route
app.get("/", (req, res) => res.send("Backend is running!"));

// ✅ Import your email routes
app.use("/send-email/form1", require("./routes/form1"));
app.use("/send-email/form2", require("./routes/form2"));
app.use("/send-email/form3", require("./routes/form3"));

// Optional: 404 route
app.use((req, res, next) => {
  res.status(404).json({ error: "Route not found" });
});

// Optional: Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// Server listen
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
