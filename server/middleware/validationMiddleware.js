const { body, param, validationResult } = require("express-validator");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors
        .array()
        .map((error) => ({ field: error.path, message: error.msg })),
    });
  }

  next();
};

const toKeywordList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const validateIdParam = (name = "id") => [
  param(name).isMongoId().withMessage(`Invalid ${name}`),
  handleValidationErrors,
];

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(["student", "supervisor", "admin"])
    .withMessage("Invalid role"),
  body("expertiseKeywords").optional(),
  handleValidationErrors,
];

const loginValidation = [
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidationErrors,
];

const profileUpdateValidation = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("expertiseKeywords").optional(),
  handleValidationErrors,
];

const proposalValidation = [
  body("title")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Title must be at least 5 characters"),
  body("abstract")
    .trim()
    .isLength({ min: 20 })
    .withMessage("Abstract must be at least 20 characters"),
  body("keywords")
    .custom((value) => toKeywordList(value).length > 0)
    .withMessage("At least one keyword is required"),
  handleValidationErrors,
];

const proposalUpdateValidation = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage("Title must be at least 5 characters"),
  body("abstract")
    .optional()
    .trim()
    .isLength({ min: 20 })
    .withMessage("Abstract must be at least 20 characters"),
  body("keywords")
    .optional()
    .custom((value) => toKeywordList(value).length > 0)
    .withMessage("At least one keyword is required"),
  body("status")
    .optional()
    .isIn(["pending", "allocated", "rejected"])
    .withMessage("Invalid status"),
  handleValidationErrors,
];

const allocationCreateValidation = [
  body("proposalId").isMongoId().withMessage("Valid proposalId is required"),
  body("supervisorId")
    .isMongoId()
    .withMessage("Valid supervisorId is required"),
  body("studentId").isMongoId().withMessage("Valid studentId is required"),
  body("matchScore")
    .isFloat({ min: 0, max: 100 })
    .withMessage("matchScore must be between 0 and 100"),
  handleValidationErrors,
];

const allocationUpdateValidation = [
  body("status")
    .isIn(["confirmed", "rejected"])
    .withMessage("Status must be confirmed or rejected"),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateIdParam,
  registerValidation,
  loginValidation,
  profileUpdateValidation,
  proposalValidation,
  proposalUpdateValidation,
  allocationCreateValidation,
  allocationUpdateValidation,
  toKeywordList,
};
