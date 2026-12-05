
import express from "express";

const router = express.Router();

const translations = {
  en: {
    welcome: "Welcome to Fraud Shield",
    scan: "Scan Now",
    safe: "Stay Safe Online",
    suspicious: "Suspicious Activity Detected",
    advice: "Never share your OTP or UPI PIN.",
    history: "Scan History"
  },

  hi: {
    welcome: "फ्रॉड शील्ड में आपका स्वागत है",
    scan: "अभी स्कैन करें",
    safe: "ऑनलाइन सुरक्षित रहें",
    suspicious: "संदिग्ध गतिविधि का पता चला",
    advice: "अपना OTP या UPI PIN कभी साझा न करें।",
    history: "स्कैन इतिहास"
  },

  kn: {
    welcome: "ಫ್ರಾಡ್ ಶೀಲ್ಡ್‌ಗೆ ಸ್ವಾಗತ",
    scan: "ಈಗ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    safe: "ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರಿ",
    suspicious: "ಸಂದೇಹಾಸ್ಪದ ಚಟುವಟಿಕೆ ಪತ್ತೆಯಾಗಿದೆ",
    advice: "ನಿಮ್ಮ OTP ಅಥವಾ UPI PIN ಅನ್ನು ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
    history: "ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ"
  }
};

router.get("/:language", (req, res) => {
  const language = req.params.language.toLowerCase();

  if (!translations[language]) {
    return res.status(404).json({
      success: false,
      message: "Language not supported.",
      availableLanguages: Object.keys(translations)
    });
  }

  res.json({
    success: true,
    feature: "Multilingual Support",
    language,
    translations: translations[language]
  });
});

export default router;
