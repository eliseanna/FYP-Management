const mongoose = require("mongoose");

const proposalSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: [true, "Please add a title"],
  },
  abstract: {
    type: String,
    required: [true, "Please add an abstract"],
  },
  keywords: {
    type: [String],
    required: true,
  },
  rejectionReason: {
    type: String,
    default: "",
  },
  reviewScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  reviewNotes: {
    type: String,
    default: "",
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  reviewedAt: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ["pending", "allocated", "rejected"],
    default: "pending",
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Proposal", proposalSchema);
