
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    project: "Fraud Shield",
    tagline: "Detect. Prevent. Stay Safe.",
    message: "Fraud Shield backend is running successfully!",
    status: "Active"
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Fraud Shield API is working."
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Fraud Shield server running on port ${PORT}`);
});
