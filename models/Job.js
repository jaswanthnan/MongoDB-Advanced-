const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: String,
    company: String,
    salary: Number
  },
  { timestamps: true }
);

// ✅ INDEXING
jobSchema.index({ title: 1 });
jobSchema.index({ salary: -1 });

module.exports = mongoose.model("Job", jobSchema);