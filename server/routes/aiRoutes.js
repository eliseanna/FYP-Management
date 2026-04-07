const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Proposal = require("../models/Proposal");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { matchProposalsWithSupervisors } = require("../services/geminiService");
const { validateIdParam } = require("../middleware/validationMiddleware");
const { logActivity } = require("../utils/logger");

// @desc    Match a proposal with supervisors using AI
// @route   POST /api/ai/match/:proposalId
// @access  Private (Admin)
router.post(
  "/match/:proposalId",
  protect,
  authorize("admin"),
  validateIdParam("proposalId"),
  async (req, res, next) => {
    try {
      const proposal = await Proposal.findById(req.params.proposalId);
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }

      const supervisors = await User.find({ role: "supervisor" });

      const matches = await matchProposalsWithSupervisors(
        proposal,
        supervisors,
      );

      await logActivity(req.user._id, "AI match generated", {
        proposalId: proposal._id,
        supervisorCount: supervisors.length,
      });

      res.json({
        proposalId: proposal._id,
        studentId: proposal.studentId ? String(proposal.studentId) : null,
        matches,
      });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
