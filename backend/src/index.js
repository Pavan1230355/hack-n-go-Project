require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const documentsRouter = require("./routes/documents");
const searchRouter = require("./routes/search");
const uploadRouter = require("./routes/upload");
const seedRouter = require("./routes/seed");
const analyticsRouter = require("./routes/analytics");
const authRouter = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", documentsRouter);
app.use("/api", searchRouter);
app.use("/api", uploadRouter);
app.use("/api", seedRouter);
app.use("/api", analyticsRouter);
app.use("/api", authRouter);

const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

connectDB(mongoUri)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(port, () => {
      console.log(`Backend running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Mongo connection failed", error);
    process.exit(1);
  });
