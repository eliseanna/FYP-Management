const express = require("express");
const router = express.Router();
const Proposal = require("../models/Proposal");
const User = require("../models/User");
const Allocation = require("../models/Allocation");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateIdParam,
  proposalValidation,
  proposalUpdateValidation,
  toKeywordList,
} = require("../middleware/validationMiddleware");
const { logActivity } = require("../utils/logger");

// @desc    Create a new proposal
// @route   POST /api/proposals
// @access  Private (Student)
router.post(
  "/",
  protect,
  authorize("student"),
  proposalValidation,
  async (req, res, next) => {
    try {
      const { title, abstract, keywords } = req.body;
      const proposal = await Proposal.create({
        studentId: req.user._id,
        title,
        abstract,
        keywords: toKeywordList(keywords),
      });

      await logActivity(req.user._id, "Proposal created", {
        proposalId: proposal._id,
      });

      res.status(201).json(proposal);
    } catch (error) {
      next(error);
    }
  },
);

// @desc    Get all proposals
// @route   GET /api/proposals
// @access  Private (Admin, Supervisor)
router.get(
  "/",
  protect,
  authorize("admin", "supervisor"),
  async (req, res, next) => {
    try {
      const proposals = await Proposal.find().populate(
        "studentId",
        "name email",
      );
      res.json(proposals);
    } catch (error) {
      next(error);
    }
  },
);

// @desc    Get student's own proposals
// @route   GET /api/proposals/my
// @access  Private (Student)
router.get("/my", protect, authorize("student"), async (req, res, next) => {
  try {
    const proposals = await Proposal.find({ studentId: req.user._id });
    res.json(proposals);
  } catch (error) {
    next(error);
  }
});

// @desc    Get proposal by ID
// @route   GET /api/proposals/:id
// @access  Private
router.get("/:id", protect, validateIdParam("id"), async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id).lean();

    if (!proposal) {
      return res.status(404).json({ message: "Proposal not found" });
    }

    const ownerId = proposal.studentId ? String(proposal.studentId) : "";
    const isOwner = ownerId === String(req.user._id);
    const isPrivileged = ["admin", "supervisor"].includes(req.user.role);

    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ message: "Not authorized" });
    }

    let student = null;
    if (ownerId) {
      student = await User.findById(ownerId).select("name email").lean();
    }

    return res.json({
      ...proposal,
      studentId: ownerId || null,
      student,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update proposal
// @route   PATCH /api/proposals/:id
// @access  Private (Owner/Admin)
router.patch(
  "/:id",
  protect,
  validateIdParam("id"),
  proposalUpdateValidation,
  async (req, res, next) => {
    try {
      const proposal = await Proposal.findById(req.params.id);

      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }

      const isOwner = String(proposal.studentId) === String(req.user._id);
      const isAdmin = req.user.role === "admin";
      const allocation = await Allocation.findOne({
        proposalId: proposal._id,
      })
        .select("supervisorId")
        .lean();

      const allocatedSupervisorId = allocation?.supervisorId
        ? String(allocation.supervisorId)
        : "";
      const isAssignedSupervisor =
        req.user.role === "supervisor" &&
        allocatedSupervisorId === String(req.user._id);

      if (!isOwner && !isAdmin && !isAssignedSupervisor) {
        return res.status(403).json({
          message:
            "Not authorized: only admin, proposal owner, or assigned supervisor can update this proposal",
        });
      }

      if (
        proposal.status === "allocated" &&
        !isAdmin &&
        !isAssignedSupervisor
      ) {
        return res
          .status(400)
          .json({ message: "Allocated proposals cannot be edited" });
      }

      const {
        title,
        abstract,
        keywords,
        status,
        rejectionReason,
        reviewScore,
        reviewNotes,
      } = req.body;
      const updates = {};

      if (isAssignedSupervisor && !isAdmin && !isOwner) {
        if (reviewScore !== undefined) updates.reviewScore = reviewScore;
        if (reviewNotes !== undefined) updates.reviewNotes = reviewNotes;
        if (status !== undefined) updates.status = status;
        if (rejectionReason !== undefined)
          updates.rejectionReason = rejectionReason;
      } else {
        if (title !== undefined) updates.title = title;
        if (abstract !== undefined) updates.abstract = abstract;
        if (keywords !== undefined) updates.keywords = toKeywordList(keywords);
        if (status !== undefined) updates.status = status;
        if (rejectionReason !== undefined)
          updates.rejectionReason = rejectionReason;
        if (reviewScore !== undefined) updates.reviewScore = reviewScore;
        if (reviewNotes !== undefined) updates.reviewNotes = reviewNotes;
      }

      if (isAssignedSupervisor || isAdmin) {
        updates.reviewedBy = req.user._id;
        updates.reviewedAt = new Date();
      }

      const updatedProposal = await Proposal.findByIdAndUpdate(
        req.params.id,
        updates,
        {
          new: true,
          runValidators: true,
        },
      );

      await logActivity(req.user._id, "Proposal updated", {
        proposalId: req.params.id,
        fields: Object.keys(updates),
      });

      return res.json(updatedProposal);
    } catch (error) {
      next(error);
    }
  },
);

// @desc    Delete proposal
// @route   DELETE /api/proposals/:id
// @access  Private (Owner/Admin)
router.delete(
  "/:id",
  protect,
  validateIdParam("id"),
  async (req, res, next) => {
    try {
      const proposal = await Proposal.findById(req.params.id);

      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }

      const isOwner = String(proposal.studentId) === String(req.user._id);
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }

      if (proposal.status === "allocated" && !isAdmin) {
        return res
          .status(400)
          .json({ message: "Allocated proposals cannot be deleted" });
      }

      await proposal.deleteOne();

      await logActivity(req.user._id, "Proposal deleted", {
        proposalId: req.params.id,
      });

      return res.json({ message: "Proposal deleted" });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
