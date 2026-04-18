const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");


// =======================
// JOB MODEL (for populate)
// =======================
const jobSchema = new mongoose.Schema({
  title: String,
  company: String,
  salary: Number
});

const Job = mongoose.model("Job", jobSchema);


// =======================
// CANDIDATE MODEL
// =======================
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

// INDEXING
candidateSchema.index({ experience: -1 });
candidateSchema.index({ name: 1 });

const Candidate = mongoose.model("Candidate", candidateSchema);


// =======================
// CREATE ONE
// =======================
router.post("/", async (req, res) => {
  try {
    const data = await Candidate.create(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// BULK INSERT
// =======================
router.post("/bulk", async (req, res) => {
  try {
    const data = await Candidate.insertMany(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// GET (Pagination + Sorting + Populate)
// =======================
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 5, sort = "experience" } = req.query;

    const data = await Candidate.find()
      .populate("job") // 🔗 Populate Job
      .sort({ [sort]: -1 }) // 🔽 Sorting
      .skip((page - 1) * limit +3) // 📄 Pagination
      .limit(Number(limit));

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
// PUT (FULL UPDATE)
// =======================
router.put("/:id", async (req, res) => {
  try {
    const data = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// PATCH (PARTIAL UPDATE)
// =======================
router.patch("/:id", async (req, res) => {
  try {
    const data = await Candidate.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// DELETE ONE
// =======================
router.delete("/:id", async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// DELETE ALL
// =======================
router.delete("/", async (req, res) => {
  try {
    await Candidate.deleteMany({});
    res.json({ message: "All candidates deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// AGGREGATION
// =======================
router.get("/aggregate", async (req, res) => {
  try {
    const result = await Candidate.aggregate([
      
      { $match: { experience: { $gte: 1 } } },

      {
        $lookup: {
          from: "jobs",
          localField: "job",
          foreignField: "_id",
          as: "jobDetails"
        }
      },

      { $unwind: "$jobDetails" },

      {
        $group: {
          _id: "$jobDetails.company",
          totalCandidates: { $sum: 1 },
          avgExperience: { $avg: "$experience" }
        }
      },

      {
        $project: {
          _id: 0,
          company: "$_id",
          totalCandidates: 1,
          avgExperience: 1
        }
      }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;