const express = require("express");
const router = express.Router();
const ActivityLog = require("../models/ActivityLog");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// @desc    Get activity logs
// @route   GET /api/logs
// @access  Private (Admin)
router.get("/", protect, authorize("admin"), async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate("userId", "name email role")
      .sort({ timestamp: -1 })
      .limit(200);

    res.json(logs);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
