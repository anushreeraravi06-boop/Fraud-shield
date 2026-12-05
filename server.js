
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import messageRoutes from "./message.js";
import urlRoutes from "./url.js";
import upiRoutes from "./upi.js";
import recommendationRoutes from "./recommendations.js";
import languageRoutes from "./language.js";
import evidenceRoutes from "./evidence.js";
import explainerRoutes from "./explainer.js";
import historyRoutes from "./history.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Home route
app.get("/", (req, res) => {
  res.json({
    project: "Fraud Shield",
    tagline: "Detect. Prevent. Stay Safe.",
    message: "Fraud Shield backend is running!",
    status: "Active"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "OK",
    message: "All systems are responding."
  });
});

// Connect all eight feature APIs
app.use("/api/message", messageRoutes);
app.use("/api/url", urlRoutes);
app.use("/api/upi", upiRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/language", languageRoutes);
app.use("/api/evidence", evidenceRoutes);
app.use("/api/explainer", explainerRoutes);
app.use("/api/history", historyRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Fraud Shield running on port ${PORT}`);
});
