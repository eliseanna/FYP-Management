const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  registerValidation,
  loginValidation,
  profileUpdateValidation,
  toKeywordList,
} = require("../middleware/validationMiddleware");
const { logActivity } = require("../utils/logger");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
router.post("/register", registerValidation, async (req, res, next) => {
  const { name, password, role, expertiseKeywords } = req.body;
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      expertiseKeywords: toKeywordList(expertiseKeywords),
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });

      await logActivity(user._id, "User registered", { role: user.role });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    next(error);
  }
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
router.post("/login", loginValidation, async (req, res, next) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const { password } = req.body;

  try {
    const user = await User.findOne({ email }).select("+password");

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });

      await logActivity(user._id, "User logged in");
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    next(error);
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
router.get("/profile", protect, async (req, res) => {
  res.json(req.user);
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put(
  "/profile",
  protect,
  profileUpdateValidation,
  async (req, res, next) => {
    try {
      const updates = {};

      if (req.body.name !== undefined) {
        updates.name = req.body.name;
      }

      if (req.body.expertiseKeywords !== undefined) {
        updates.expertiseKeywords = toKeywordList(req.body.expertiseKeywords);
      }

      const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
      }).select("-password");

      await logActivity(req.user._id, "User profile updated", {
        fields: Object.keys(updates),
      });

      res.json(updatedUser);
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
