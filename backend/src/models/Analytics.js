const mongoose = require("mongoose");

const AnalyticsSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    searchCount: { type: Number, default: 0 },
    uploadCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

AnalyticsSchema.index({ date: 1 }, { unique: true });

module.exports = mongoose.model("Analytics", AnalyticsSchema);
