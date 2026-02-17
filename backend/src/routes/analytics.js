const express = require("express");
const Analytics = require("../models/Analytics");
const Document = require("../models/Document");

const router = express.Router();

router.get("/analytics/daily", async (_req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const analytics = await Analytics.find({
      createdAt: { $gte: sevenDaysAgo }
    }).sort({ date: 1 });

    const dailyData = analytics.map((item) => ({
      date: item.date,
      searches: item.searchCount,
      uploads: item.uploadCount
    }));

    return res.status(200).json(dailyData);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/analytics/summary", async (_req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    
    const totalDocs = await Document.countDocuments();
    
    const allAnalytics = await Analytics.find();
    const totalSearches = allAnalytics.reduce((sum, item) => sum + item.searchCount, 0);
    
    const todayAnalytics = await Analytics.findOne({ date: today });
    const searchesToday = todayAnalytics ? todayAnalytics.searchCount : 0;

    return res.status(200).json({
      totalSearches,
      totalDocuments: totalDocs,
      searchesToday
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
