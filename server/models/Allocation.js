const mongoose = require("mongoose");

const allocationSchema = new mongoose.Schema({
  proposalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Proposal",
    required: true,
  },
  supervisorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "rejected"],
    default: "confirmed",
  },
  allocatedAt: {
    type: Date,
    default: Date.now,
  },
  confirmedByAdmin: {
    type: Boolean,
    default: false,
  },
  adminReviewedAt: {
    type: Date,
    default: null,
  },
  adminNotes: {
    type: String,
    default: "",
  },
});

allocationSchema.index({ proposalId: 1 }, { unique: true });

module.exports = mongoose.model("Allocation", allocationSchema);
