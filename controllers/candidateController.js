const Candidate = require("../models/Candidate");


// =======================
// ✅ CREATE CANDIDATE
// =======================
exports.createCandidate = async (req, res) => {
  try {
    const data = await Candidate.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


// =======================
// ✅ GET CANDIDATES
// Pagination + Sorting + Populate
// =======================
exports.getCandidates = async (req, res) => {
  try {
    const { page = 1, limit = 5, sort = "experience" } = req.query;

    const data = await Candidate.find()
      .populate("job") // 🔗 Populate Job Data
      .sort({ [sort]: -1 }) // 🔽 Sorting (descending)
      .skip((page - 1) * limit) // 📄 Pagination skip
      .limit(Number(limit)); // 📄 Limit

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// =======================
// ✅ AGGREGATION PIPELINE
// $match + $lookup + $group + $project
// =======================
exports.aggregateData = async (req, res) => {
  try {
    const result = await Candidate.aggregate([
      
      // 🔍 MATCH (filter candidates)
      {
        $match: { experience: { $gte: 1 } }
      },

      // 🔗 LOOKUP (join with jobs collection)
      {
        $lookup: {
          from: "jobs",
          localField: "job",
          foreignField: "_id",
          as: "jobDetails"
        }
      },

      // 🔄 UNWIND array
      {
        $unwind: "$jobDetails"
      },

      // 📊 GROUP (calculate data)
      {
        $group: {
          _id: "$jobDetails.company",
          totalCandidates: { $sum: 1 },
          avgExperience: { $avg: "$experience" }
        }
      },

      // 🎯 PROJECT (final output)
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
};