const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (error, req, res, next) => {
  const statusCode =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  if (error.code === 11000) {
    res.status(400);
    return res.json({
      message: "Duplicate resource detected",
      details: error.keyValue,
    });
  }

  if (error.name === "ValidationError") {
    res.status(400);
    return res.json({
      message: "Validation failed",
      details: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.name === "CastError") {
    res.status(400);
    return res.json({ message: "Invalid resource id" });
  }

  res.status(statusCode).json({
    message: error.message || "Server error",
    stack: process.env.NODE_ENV === "production" ? null : error.stack,
  });
};

module.exports = { notFound, errorHandler };
