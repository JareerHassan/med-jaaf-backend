require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple GET /
app.get("/", (req, res) => res.send("Backend is running!"));


// Import routes
app.use("/send-email/form1", require("./routes/form1"));
app.use("/send-email/form2", require("./routes/form2"));
app.use("/send-email/form3", require("./routes/form3"));


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
