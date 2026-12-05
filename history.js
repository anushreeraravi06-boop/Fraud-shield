
import express from "express";
import { randomUUID } from "crypto";

const router = express.Router();

// Temporary scan history storage.
// Records will be lost when the server restarts.
const scanHistory = [];

router.post("/save", (req, res) => {
  const { scanType, result, details } = req.body;

  if (
    typeof scanType !== "string" ||
    !scanType.trim() ||
    typeof result !== "string" ||
    !result.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Scan type and result are required."
    });
  }

  const record = {
    id: randomUUID(),
    scanType: scanType.trim(),
    result: result.trim(),
    details: details ?? null,
    date: new Date().toISOString()
  };

  scanHistory.unshift(record);

  res.status(201).json({
    success: true,
    message: "Scan saved successfully.",
    scan: record
  });
});

// Get all scan history
router.get("/", (req, res) => {
  res.json({
    success: true,
    totalScans: scanHistory.length,
    history: scanHistory
  });
});

// Delete a scan by ID
router.delete("/:id", (req, res) => {
  const index = scanHistory.findIndex(
    scan => scan.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Scan record not found."
    });
  }

  scanHistory.splice(index, 1);

  res.json({
    success: true,
    message: "Scan record deleted successfully."
  });
});

export default router;
