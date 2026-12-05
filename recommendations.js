
import express from "express";

const router = express.Router();

router.post("/suggest", (req, res) => {
  const { scanType, result, warnings = [] } = req.body;

  if (!scanType || typeof scanType !== "string") {
    return res.status(400).json({
      success: false,
      message: "Please provide the scan type."
    });
  }

  if (!Array.isArray(warnings)) {
    return res.status(400).json({
      success: false,
      message: "Warnings must be provided as a list."
    });
  }

  const suspicious = warnings.length > 0 ||
    /suspicious|warning|high risk/i.test(String(result || ""));

  let recommendations = [];

  if (suspicious) {
    recommendations = [
      "Do not click suspicious links or follow unknown payment instructions.",
      "Never share your OTP, UPI PIN, password or banking details.",
      "Verify the sender through an official contact number or website.",
      "Do not make payments until you have verified the request.",
      "If money has been lost, contact your bank immediately and report the incident."
    ];
  } else {
    recommendations = [
      "No common warning signs were detected, but this does not guarantee safety.",
      "Verify the sender or recipient before proceeding.",
      "Use only official banking and payment applications.",
      "Never share your OTP, UPI PIN or password."
    ];
  }

  res.json({
    success: true,
    feature: "Smart Action Recommendation",
    scanType,
    result: suspicious ? "Caution Recommended" : "General Safety Recommended",
    recommendations
  });
});

export default router;
