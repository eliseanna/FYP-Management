const express = require("express");
const router = express.Router();
const Allocation = require("../models/Allocation");
const Proposal = require("../models/Proposal");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateIdParam,
  allocationCreateValidation,
  allocationUpdateValidation,
} = require("../middleware/validationMiddleware");
const { logActivity } = require("../utils/logger");

// @desc    Create an allocation
// @route   POST /api/allocations
// @access  Private (Admin)
router.post(
  "/",
  protect,
  authorize("admin"),
  allocationCreateValidation,
  async (req, res, next) => {
    try {
      const { proposalId, supervisorId, studentId, matchScore } = req.body;

      const proposal = await Proposal.findById(proposalId);

      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }

      const existingAllocation = await Allocation.findOne({ proposalId });

      if (existingAllocation) {
        return res
          .status(400)
          .json({ message: "Proposal already has an allocation" });
      }

      const allocation = await Allocation.create({
        proposalId,
        supervisorId,
        studentId,
        matchScore,
        confirmedByAdmin: true,
        status: "confirmed",
        adminReviewedAt: new Date(),
      });

      // Update proposal status
      await Proposal.findByIdAndUpdate(proposalId, { status: "allocated" });

      await logActivity(req.user._id, "Allocation created", {
        allocationId: allocation._id,
        proposalId,
        supervisorId,
        matchScore,
      });

      res.status(201).json(allocation);
    } catch (error) {
      next(error);
    }
  },
);

// @desc    Get all allocations
// @route   GET /api/allocations
// @access  Private
router.get("/", protect, async (req, res, next) => {
  try {
    const allocations = await Allocation.find()
      .populate("proposalId")
      .populate("supervisorId", "name email")
      .populate("studentId", "name email");
    res.json(allocations);
  } catch (error) {
    next(error);
  }
});

// @desc    Get allocation for a proposal
// @route   GET /api/allocations/proposal/:proposalId
// @access  Private
router.get(
  "/proposal/:proposalId",
  protect,
  validateIdParam("proposalId"),
  async (req, res, next) => {
    try {
      const allocation = await Allocation.findOne({
        proposalId: req.params.proposalId,
      })
        .populate("proposalId")
        .populate("supervisorId", "name email expertiseKeywords")
        .populate("studentId", "name email");

      if (!allocation) {
        return res.status(404).json({ message: "Allocation not found" });
      }

      return res.json(allocation);
    } catch (error) {
      next(error);
    }
  },
);

// @desc    Update allocation status
// @route   PATCH /api/allocations/:id
// @access  Private (Admin)
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  validateIdParam("id"),
  allocationUpdateValidation,
  async (req, res, next) => {
    try {
      const allocation = await Allocation.findById(req.params.id);

      if (!allocation) {
        return res.status(404).json({ message: "Allocation not found" });
      }

      allocation.status = req.body.status;
      allocation.confirmedByAdmin = req.body.status === "confirmed";
      allocation.adminReviewedAt = new Date();
      if (req.body.adminNotes !== undefined) {
        allocation.adminNotes = req.body.adminNotes;
      }

      await allocation.save();

      if (req.body.status === "confirmed") {
        await Proposal.findByIdAndUpdate(allocation.proposalId, {
          status: "allocated",
        });
      }

      if (req.body.status === "rejected") {
        await Proposal.findByIdAndUpdate(allocation.proposalId, {
          status: "rejected",
        });
      }

      await logActivity(req.user._id, "Allocation updated", {
        allocationId: allocation._id,
        status: req.body.status,
      });

      return res.json(allocation);
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
