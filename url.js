
import express from "express";

const router = express.Router();

router.post("/scan", (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== "string" || !url.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a website URL."
    });
  }

  let parsedURL;

  try {
    parsedURL = new URL(
      /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(url.trim())
        ? url.trim()
        : `https://${url.trim()}`
    );
  } catch {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid website URL."
    });
  }

  const warnings = [];

  if (parsedURL.protocol !== "https:") {
    warnings.push("Website does not use HTTPS encryption.");
  }

  if (parsedURL.username || parsedURL.password) {
    warnings.push("URL contains unusual login information.");
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsedURL.hostname)) {
    warnings.push("Website uses an IP address instead of a domain name.");
  }

  if (parsedURL.hostname.includes("xn--")) {
    warnings.push("Website uses an internationalized domain that needs careful verification.");
  }

  const suspiciousWords = [
    "login",
    "verify",
    "free",
    "prize",
    "reward",
    "urgent",
    "account"
  ];

  if (
    suspiciousWords.some(word =>
      parsedURL.hostname.toLowerCase().includes(word)
    )
  ) {
    warnings.push("Website domain contains words commonly used in deceptive links.");
  }

  res.json({
    success: true,
    feature: "URL / Website Scanner",
    url: parsedURL.href,
    result: warnings.length > 0
      ? "Potential Warning Signs Found"
      : "No Basic Warning Signs Detected",
    warningCount: warnings.length,
    warnings,
    advice: "Do not enter passwords, OTPs or payment details unless you have independently verified the website."
  });
});

export default router;
