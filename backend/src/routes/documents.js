const express = require("express");
const Document = require("../models/Document");

const router = express.Router();

router.post("/documents", async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }

    const doc = await Document.create({ title, content });
    return res.status(201).json(doc);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/documents", async (_req, res) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 });
    return res.status(200).json(docs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
