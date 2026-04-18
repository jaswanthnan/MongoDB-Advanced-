const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// =======================
// MODEL (inside same file)
// =======================
const jobSchema = new mongoose.Schema(
  {
    title: String,
    company: String,
    salary: Number
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);


// =======================
// CREATE ONE JOB
// =======================
router.post("/", async (req, res) => {
  try {
    const job = await Job.create(req.body);
    res.json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// CREATE MANY (BULK)
// =======================
router.post("/bulk", async (req, res) => {
  try {
    const jobs = await Job.insertMany(req.body);
    res.json(jobs);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// GET ALL JOBS
// =======================
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find();
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
// PUT (FULL UPDATE)
// =======================
router.put("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// PATCH (PARTIAL UPDATE)
// =======================
router.patch("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// =======================
// DELETE ONE
// =======================
router.delete("/:id", async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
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
    await Job.deleteMany({});
    res.json({ message: "All jobs deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;