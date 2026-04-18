const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    experience: Number,
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job"
    }
  },
  { timestamps: true }
);

// ✅ INDEXING
candidateSchema.index({ experience: -1 });
candidateSchema.index({ name: 1 });

module.exports = mongoose.model("Candidate", candidateSchema);