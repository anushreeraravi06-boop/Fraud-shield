
import express from "express";

const router = express.Router();

router.post("/check", (req, res) => {
  const { upiId, paymentMessage } = req.body;

  if (!upiId || typeof upiId !== "string" || !upiId.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a UPI ID."
    });
  }

  const id = upiId.trim();
  const warnings = [];

  // Basic UPI ID format check
  const upiPattern = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

  if (!upiPattern.test(id)) {
    warnings.push("UPI ID format appears invalid.");
  }

  // Check for suspicious payment instructions
  if (typeof paymentMessage === "string") {
    const message = paymentMessage.toLowerCase();

    if (/collect request|approve.*request|receive money.*pin/.test(message)) {
      warnings.push("Be careful: receiving money should not require entering your UPI PIN.");
    }

    if (/urgent|immediately|account blocked/.test(message)) {
      warnings.push("Payment message creates urgency or pressure.");
    }

    if (/otp|share.*pin|tell.*pin/.test(message)) {
      warnings.push("Message requests confidential banking information.");
    }
  }

  res.json({
    success: true,
    feature: "UPI Payment Safety Checker",
    upiId: id,
    result: warnings.length > 0
      ? "Warning Signs Found"
      : "No Basic Warning Signs Detected",
    warningCount: warnings.length,
    warnings,
    advice: "Never share your UPI PIN or OTP. Enter your UPI PIN only inside your trusted UPI app when you intend to make a payment."
  });
});

export default router;
