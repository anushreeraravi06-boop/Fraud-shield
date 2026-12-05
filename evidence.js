
import express from "express";
import { randomUUID } from "crypto";

const router = express.Router();

// Temporary in-memory evidence storage.
// Records will be lost when the server restarts.
const evidenceRecords = [];

router.post("/submit", (req, res) => {
  const {
    evidenceType,
    description,
    referenceNumber,
    contactNumber
  } = req.body;

  if (
    !evidenceType ||
    typeof evidenceType !== "string" ||
    !description ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Evidence type and description are required."
    });
  }

  const record = {
    id: randomUUID(),
    evidenceType: evidenceType.trim(),
    description: description.trim(),
    referenceNumber:
      typeof referenceNumber === "string"
        ? referenceNumber.trim()
        : "",
    contactNumber:
      typeof contactNumber === "string"
        ? contactNumber.trim()
        : "",
    submittedAt: new Date().toISOString()
  };

  evidenceRecords.push(record);

  res.status(201).json({
    success: true,
    feature: "Digital Evidence Collector",
    message: "Evidence details submitted successfully.",
    evidence: record
  });
});

router.get("/", (req, res) => {
  res.json({
    success: true,
    count: evidenceRecords.length,
    evidence: evidenceRecords
  });
});

export default router;
