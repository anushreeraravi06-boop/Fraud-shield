
import express from "express";

const router = express.Router();

router.post("/scan", (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a message to scan."
    });
  }

  const text = message.toLowerCase();

  const warningSigns = [
    { pattern: /otp|one.time.password/, reason: "Requests for OTP information" },
    { pattern: /upi pin|atm pin|card pin|password/, reason: "Requests for confidential banking details" },
    { pattern: /urgent|immediately|account blocked|suspended/, reason: "Creates urgency or fear" },
    { pattern: /prize|lottery|won.*reward|free gift/, reason: "Promises unexpected rewards" },
    { pattern: /click here|verify now|claim now/, reason: "Uses suspicious action requests" },
    { pattern: /send money|transfer money|pay now/, reason: "Requests an immediate payment" }
  ];

  const detectedSigns = warningSigns
    .filter(item => item.pattern.test(text))
    .map(item => item.reason);

  const result = detectedSigns.length > 0
    ? "Suspicious Message"
    : "No Common Scam Signs Detected";

  res.json({
    success: true,
    feature: "AI Message Scam Detector",
    result,
    warningCount: detectedSigns.length,
    warningSigns: detectedSigns,
    advice: detectedSigns.length > 0
      ? "Do not share OTPs, PINs or passwords. Verify the sender through an official channel."
      : "No common warning signs were detected. Still verify the sender before taking action."
  });
});

export default router;
