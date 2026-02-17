const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const cheerio = require("cheerio");
const Document = require("../models/Document");
const Analytics = require("../models/Analytics");
const createAiClient = require("../services/aiClient");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const extractText = async (file) => {
  const ext = file.originalname.split(".").pop().toLowerCase();

  if (ext === "pdf") {
    const data = await pdfParse(file.buffer);
    return data.text;
  } else if (ext === "docx" || ext === "doc") {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  } else if (["txt", "md", "json", "csv"].includes(ext)) {
    return file.buffer.toString("utf-8");
  } else if (ext === "html" || ext === "htm") {
    const html = file.buffer.toString("utf-8");
    const $ = cheerio.load(html);
    return $.text();
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
};

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const text = await extractText(req.file);
    const title = req.file.originalname.replace(/\.[^/.]+$/, "");

    console.log(`Extracted ${text.length} characters from ${title}`);

    const doc = await Document.create({ title, content: text });

    const aiClient = createAiClient(process.env.AI_SERVICE_URL);
    const payload = [{ id: doc._id.toString(), text: `${doc.title}\n${doc.content}` }];
    const { embeddings } = await aiClient.indexDocuments(payload);

    if (embeddings && embeddings.length > 0) {
      doc.embedding = embeddings[0].vector;
      await doc.save();
      console.log(`Embedding saved for ${title}: ${doc.embedding.length} dimensions`);
    }

    const today = new Date().toISOString().split("T")[0];
    await Analytics.findOneAndUpdate(
      { date: today },
      { $inc: { uploadCount: 1 } },
      { upsert: true }
    );

    return res.status(201).json({ 
      message: "File uploaded and embedded", 
      document: { id: doc._id, title: doc.title, contentLength: doc.content.length } 
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
