const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateIdParam,
  profileUpdateValidation,
  toKeywordList,
} = require("../middleware/validationMiddleware");
const { logActivity } = require("../utils/logger");

router.get("/", protect, authorize("admin"), async (req, res, next) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:id",
  protect,
  authorize("admin"),
  validateIdParam("id"),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id).select("-password");

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(user);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:id",
  protect,
  authorize("admin"),
  validateIdParam("id"),
  profileUpdateValidation,
  async (req, res, next) => {
    try {
      const updates = {};

      if (req.body.name !== undefined) {
        updates.name = req.body.name;
      }

      if (req.body.role !== undefined) {
        updates.role = req.body.role;
      }

      if (req.body.expertiseKeywords !== undefined) {
        updates.expertiseKeywords = toKeywordList(req.body.expertiseKeywords);
      }

      const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).select("-password");

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      await logActivity(req.user._id, "User updated by admin", {
        targetUserId: req.params.id,
        fields: Object.keys(updates),
      });

      return res.json(updatedUser);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validateIdParam("id"),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await user.deleteOne();

      await logActivity(req.user._id, "User deleted by admin", {
        targetUserId: req.params.id,
      });

      return res.json({ message: "User deleted" });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
