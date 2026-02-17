const express = require("express");
const Document = require("../models/Document");
const Analytics = require("../models/Analytics");
const createAiClient = require("../services/aiClient");

const router = express.Router();

router.post("/generate-embeddings", async (req, res) => {
  try {
    const { force = false } = req.body || {};
    const docs = await Document.find(force ? {} : { embedding: { $size: 0 } });

    if (docs.length === 0) {
      return res.status(200).json({ message: "No documents to embed" });
    }

    const aiClient = createAiClient(process.env.AI_SERVICE_URL);

    const payload = docs.map((doc) => ({
      id: doc._id.toString(),
      text: `${doc.title}\n${doc.content}`
    }));

    const { embeddings } = await aiClient.indexDocuments(payload);

    const bulkOps = embeddings.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { embedding: item.vector } }
      }
    }));

    await Document.bulkWrite(bulkOps);

    return res.status(200).json({ message: "Embeddings generated", count: embeddings.length });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/search", async (req, res) => {
  try {
    const { query, topK = 5 } = req.body || {};
    if (!query) {
      return res.status(400).json({ message: "query is required" });
    }

    const aiClient = createAiClient(process.env.AI_SERVICE_URL);
    const result = await aiClient.search(query, topK);

    const ids = result.results.map((item) => item.id);
    const docs = await Document.find({ _id: { $in: ids } });
    const docMap = new Map(docs.map((doc) => [doc._id.toString(), doc]));

    const ranked = result.results
      .map((item) => ({
        score: item.score,
        document: docMap.get(item.id)
      }))
      .filter((item) => item.document);

    const today = new Date().toISOString().split("T")[0];
    await Analytics.findOneAndUpdate(
      { date: today },
      { $inc: { searchCount: 1 } },
      { upsert: true }
    );

    return res.status(200).json({ results: ranked });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
