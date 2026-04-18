const express = require("express");
const mongoose = require("mongoose");

const app = express();

app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/advancedDB")
  .then(() => console.log("MongoDB Connected"));

// ✅ FIXED PATH
app.use("/api/jobs", require("./routes/jobRoutes"));

app.listen(5000, () => {
  console.log("Server running on port 5000");
});