const ActivityLog = require("../models/ActivityLog");

const logActivity = async (userId, action, details = {}) => {
  if (!userId) {
    return;
  }

  try {
    await ActivityLog.create({
      userId,
      action,
      details,
    });
  } catch (error) {
    console.error("Activity log failed:", error.message);
  }
};

module.exports = { logActivity };
