
import express from "express";

const router = express.Router();

router.post("/explain", (req, res) => {
  const { warningSigns = [], scanType } = req.body;

  if (!Array.isArray(warningSigns)) {
    return res.status(400).json({
      success: false,
      message: "Warning signs must be provided as a list."
    });
  }

  if (
    warningSigns.length > 20 ||
    !warningSigns.every(
      item => typeof item === "string" && item.length <= 200
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide up to 20 valid warning signs."
    });
  }

  const explanations = warningSigns.map(sign => ({
    warning: sign,
    explanation: `This may be suspicious because it can be used to trick people into sharing sensitive information or making unsafe payments.`
  }));

  res.json({
    success: true,
    feature: "Scam Explainer",
    scanType: typeof scanType === "string" ? scanType : "General",
    summary: warningSigns.length > 0
      ? "The scan identified warning signs that deserve attention."
      : "No warning signs were provided for explanation.",
    explanations,
    safetyTip: "Never share your OTP, UPI PIN, password or banking credentials with anyone."
  });
});

export default router;
