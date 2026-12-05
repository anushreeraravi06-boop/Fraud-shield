
/* ==========================================
   FRAUD SHIELD
   Main JavaScript Application
   ========================================== */

"use strict";

// ==========================================
// 1. GENERAL UTILITIES
// ==========================================

const $ = (id) => document.getElementById(id);

const STORAGE = {
  history: "fraudShieldHistory",
  evidence: "fraudShieldEvidence"
};

let lastScan = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function readStorage(key, fallback = []) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    alert("Storage is full or unavailable. Please clear some browser data.");
    return false;
  }
}

// ==========================================
// 2. NAVIGATION AND FEATURE SELECTION
// ==========================================

function openTool(name) {
  const selector = $("toolSelect");

  if (!selector) return;

  selector.value = name;
  showTool();

  $("tools").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function showTool() {
  const selected = $("toolSelect").value;

  const tools = [
    "message",
    "url",
    "upi",
    "recommend",
    "evidence",
    "explainer",
    "history"
  ];

  tools.forEach(name => {
    const section = $(name + "Tool");

    if (section) {
      section.hidden = name !== selected;
    }
  });

  if (selected === "history") {
    renderHistory();
  }
}

// ==========================================
// 3. SCAN HISTORY MANAGEMENT
// ==========================================

function saveHistory(type, input, result, details = "") {
  const history = readStorage(STORAGE.history);

  const record = {
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    type: type,
    input: String(input).slice(0, 500),
    result: result,
    details: details,
    date: new Date().toLocaleString("en-IN")
  };

  history.unshift(record);

  const saved = writeStorage(
    STORAGE.history,
    history.slice(0, 100)
  );

  if (saved) lastScan = record;

  return saved;
}

function renderHistory() {
  const container = $("historyList");
  if (!container) return;

  const history = readStorage(STORAGE.history);

  if (history.length === 0) {
    container.innerHTML = "<p>No previous scans available.</p>";
    return;
  }

  container.innerHTML = history.map(item => `
    <div class="history-item">
      <b>${escapeHTML(item.type)}</b>
      <p>${escapeHTML(item.input)}</p>
      <p><strong>Result:</strong> ${escapeHTML(item.result)}</p>
      <p class="small">${escapeHTML(item.date)}</p>
      <button onclick="viewHistoryItem('${escapeHTML(item.id)}')">
        View Details
      </button>
      <button onclick="deleteHistoryItem('${escapeHTML(item.id)}')"
        style="background:#8b3025">
        Delete
      </button>
      <div id="history-detail-${escapeHTML(item.id)}"></div>
    </div>
  `).join("");
}

function viewHistoryItem(id) {
  const item = readStorage(STORAGE.history)
    .find(record => record.id === id);

  if (!item) return;

  const target = $("history-detail-" + id);

  target.innerHTML = `
    <div class="result" style="display:block">
      <p><b>Scan type:</b> ${escapeHTML(item.type)}</p>
      <p><b>Submitted:</b> ${escapeHTML(item.input)}</p>
      <p><b>Result:</b> ${escapeHTML(item.result)}</p>
      <p><b>Explanation:</b> ${escapeHTML(item.details)}</p>
      <p><b>Date:</b> ${escapeHTML(item.date)}</p>
    </div>
  `;
}

function deleteHistoryItem(id) {
  if (!confirm("Delete this scan record?")) return;

  const history = readStorage(STORAGE.history)
    .filter(item => item.id !== id);

  writeStorage(STORAGE.history, history);
  renderHistory();
}

function clearHistory() {
  if (!confirm("Are you sure you want to clear all scan history?")) {
    return;
  }

  localStorage.removeItem(STORAGE.history);
  lastScan = null;
  renderHistory();
}

// ==========================================
// 4. DISPLAY SCAN RESULTS
// ==========================================

function showResult(id, level, explanation, advice) {
  const container = $(id);
  if (!container) return;

  const isSafe = level === "Potentially Safe";

  container.style.display = "block";

  container.innerHTML = `
    <h3 class="${isSafe ? "safe" : "warning"}">
      ${escapeHTML(level)}
    </h3>

    <p>${escapeHTML(explanation)}</p>

    <br>

    <b>Recommended Action:</b>

    <p>${escapeHTML(advice)}</p>

    <p class="small">
      This is a preliminary assessment and cannot guarantee safety.
    </p>
  `;
}

// ==========================================
// 5. AI MESSAGE SCAM DETECTOR
// ==========================================

function scanMessage() {
  const message = $("messageInput").value.trim();

  if (!message) {
    alert("Please enter a message to analyse.");
    return;
  }

  const text = message.toLowerCase();

  const patterns = [
    {
      regex: /\b(share|send|tell|provide|reveal)\b.{0,35}\b(otp|pin|password)\b|\b(otp|pin|password)\b.{0,35}\b(share|send|tell|provide|reveal)\b/,
      reason: "The message may be requesting confidential authentication information."
    },
    {
      regex: /\b(account|bank|card)\b.{0,40}\b(block|suspend|freeze|deactivate)\b/,
      reason: "The message uses an account-blocking warning."
    },
    {
      regex: /\b(kyc|verification)\b.{0,40}\b(expire|update|suspend|block|verify)\b/,
      reason: "The message contains an urgent KYC or verification request."
    },
    {
      regex: /\b(urgent|immediately|limited time|act now|within 24 hours)\b/,
      reason: "The message creates a sense of urgency."
    },
    {
      regex: /\b(prize|lottery|winner|reward|cashback)\b/,
      reason: "The message may contain an unexpected prize or reward claim."
    },
    {
      regex: /\b(click|open|visit)\b.{0,35}\b(link|url|website)\b/,
      reason: "The message asks the recipient to open a link."
    },
    {
      regex: /\b(receive|get)\b.{0,25}\b(payment|money)\b.{0,35}\b(pin|otp)\b/,
      reason: "The message may incorrectly suggest that credentials are needed to receive money."
    }
  ];

  const detected = patterns.filter(item => item.regex.test(text));

  let level;
  let explanation;
  let advice;

  if (detected.length >= 3) {
    level = "High Risk";
    explanation = detected.map(item => item.reason).join(" ");
    advice = "Do not click links, reply or share confidential information. Verify independently through your official bank.";
  } else if (detected.length >= 1) {
    level = "Suspicious";
    explanation = detected.map(item => item.reason).join(" ");
    advice = "Verify the sender and message using official banking channels before taking action.";
  } else {
    level = "Potentially Safe";
    explanation = "No matching warning patterns were identified. This does not establish that the message is genuine.";
    advice = "Remain cautious. Never share your OTP, UPI PIN or banking password.";
  }

  showResult("messageResult", level, explanation, advice);

  saveHistory("Message Scam Detection", message, level, explanation);

  updateRecommendations(level, advice);
}

// ==========================================
// 6. URL / WEBSITE SCANNER
// ==========================================

function scanURL() {
  const input = $("urlInput").value.trim();

  if (!input) {
    alert("Please enter a website URL.");
    return;
  }

  let url;

  try {
    url = new URL(input);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Unsupported protocol");
    }

  } catch {
    showResult(
      "urlResult",
      "High Risk",
      "The entered URL is invalid or uses an unsupported protocol.",
      "Check the website address carefully. Do not open malformed or unexpected links."
    );

    saveHistory("URL Scanner", input, "High Risk", "Invalid URL format.");
    return;
  }

  const host = url.hostname.toLowerCase();
  const flags = [];

  if (url.protocol !== "https:") {
    flags.push("The connection does not use HTTPS.");
  }

  if (url.username || url.password) {
    flags.push("The URL contains embedded login credentials.");
  }

  if (host.includes("xn--")) {
    flags.push("The domain uses internationalized encoding.");
  }

  if (host.split(".").length > 4) {
    flags.push("The domain contains an unusually complex subdomain structure.");
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    flags.push("The website uses an IP address instead of a normal domain name.");
  }

  if (host.length > 60) {
    flags.push("The domain name is unusually long.");
  }

  if (/(login|verify|secure|bank|account|update|kyc)/i.test(host)) {
    flags.push("The domain contains banking or verification-related terms. This alone does not establish fraud.");
  }

  if (flags.length >= 2) {
    level = "High Risk";
  } else if (flags.length === 1) {
    level = "Suspicious";
  } else {
    level = "Potentially Safe";
  }

  const explanation = flags.length
    ? flags.join(" ")
    : "No basic suspicious URL patterns were identified.";

  const advice = "Verify the exact domain independently through the official organisation. HTTPS alone does not prove legitimacy.";

  showResult("urlResult", level, explanation, advice);

  saveHistory("URL Scanner", input, level, explanation);

  updateRecommendations(level, advice);
}

// ==========================================
// 7. UPI PAYMENT SAFETY CHECKER
// ==========================================

function scanUPI() {
  const input = $("upiInput").value.trim();

  if (!input) {
    alert("Please describe the UPI payment request.");
    return;
  }

  const text = input.toLowerCase();

  const patterns = [
    {
      regex: /\b(pin|upi pin)\b.{0,40}\b(receive|get money|payment)\b|\b(receive|get money)\b.{0,40}\b(pin|upi pin)\b/,
      reason: "A UPI PIN is not required to receive money."
    },
    {
      regex: /\b(share|tell|send|reveal|provide)\b.{0,30}\botp\b|\botp\b.{0,30}\b(share|tell|send|reveal)\b/,
      reason: "Sharing an OTP can expose your account to fraud."
    },
    {
      regex: /\b(share|tell|send|reveal)\b.{0,30}\bpin\b/,
      reason: "Never disclose your UPI PIN."
    },
    {
      regex: /\b(scan|send|pay)\b.{0,35}\b(qr|money)\b.{0,35}\b(receive|get)\b/,
      reason: "The payment instructions may confuse sending and receiving money."
    },
    {
      regex: /\b(collect request|payment request)\b/,
      reason: "An unexpected collect request may authorize a debit if approved with your PIN."
    }
  ];

  const detected = patterns.filter(item => item.regex.test(text));

  let level;
  let explanation;
  let advice;

  if (detected.length >= 2) {
    level = "High Risk";
    explanation = detected.map(item => item.reason).join(" ");
    advice = "Do not approve the request or share credentials. Verify the payment details in your official UPI application.";
  } else if (detected.length === 1) {
    level = "Suspicious";
    explanation = detected[0].reason;
    advice = "Check whether the request is asking you to authorize a debit. Never enter your PIN to receive money.";
  } else {
    level = "Potentially Safe";
    explanation = "No matching unsafe payment instructions were detected.";
    advice = "Check the recipient, amount and transaction details before authorizing any payment.";
  }

  showResult("upiResult", level, explanation, advice);

  saveHistory("UPI Safety Checker", input, level, explanation);

  updateRecommendations(level, advice);
}

// ==========================================
// 8. SMART ACTION RECOMMENDATIONS
// ==========================================

function updateRecommendations(level, advice) {
  const container = $("recommendTool");

  if (!container) return;

  const existing = container.querySelector("#dynamicRecommendations");

  if (existing) existing.remove();

  const section = document.createElement("div");
  section.id = "dynamicRecommendations";
  section.className = "result";
  section.style.display = "block";

  const heading = document.createElement("h3");
  heading.textContent = "Recommendations Based on Your Latest Scan";

  const result = document.createElement("p");
  result.textContent = "Scan result: " + level;

  const recommendation = document.createElement("p");
  recommendation.textContent = advice;

  section.append(heading, result, recommendation);
  container.appendChild(section);
}

// ==========================================
// 9. DIGITAL EVIDENCE COLLECTOR
// ==========================================

function saveEvidence() {
  const description = $("evidenceDescription").value.trim();
  const file = $("evidenceFile").files[0];

  if (!description && !file) {
    alert("Please add a description or choose a file.");
    return;
  }

  if (file && file.size > 5 * 1024 * 1024) {
    alert("File size must be below 5 MB.");
    return;
  }

  const evidence = readStorage(STORAGE.evidence);

  const record = {
    id: Date.now().toString(),
    description: description,
    fileName: file ? file.name : "No file uploaded",
    fileSize: file ? file.size : 0,
    date: new Date().toLocaleString("en-IN")
  };

  evidence.unshift(record);

  if (!writeStorage(STORAGE.evidence, evidence)) return;

  const result = $("evidenceResult");

  result.style.display = "block";
  result.innerHTML = `
    <h3 class="safe">Evidence Details Saved!</h3>
    <p><b>Description:</b> ${escapeHTML(description)}</p>
    <p><b>File:</b> ${escapeHTML(record.fileName)}</p>
    <p><b>Date:</b> ${escapeHTML(record.date)}</p>
    <p class="small">
      Only evidence metadata has been saved locally.
      The uploaded file itself has not been transferred to a secure server.
    </p>
  `;

  $("evidenceDescription").value = "";
  $("evidenceFile").value = "";

  renderEvidence();
}

function renderEvidence() {
  const container = $("evidenceTool");
  if (!container) return;

  let list = $("evidenceRecords");

  if (!list) {
    list = document.createElement("div");
    list.id = "evidenceRecords";
    container.appendChild(list);
  }

  const records = readStorage(STORAGE.evidence);

  list.innerHTML = "<h3>Saved Evidence Records</h3>" +
    (records.length
      ? records.map(item => `
        <div class="history-item">
          <p>${escapeHTML(item.description)}</p>
          <p>${escapeHTML(item.fileName)}</p>
          <p class="small">${escapeHTML(item.date)}</p>
          <button onclick="deleteEvidence('${escapeHTML(item.id)}')"
            style="background:#8b3025">Delete</button>
        </div>
      `).join("")
      : "<p>No evidence records saved yet.</p>");
}

function deleteEvidence(id) {
  if (!confirm("Delete this evidence record?")) return;

  const records = readStorage(STORAGE.evidence)
    .filter(item => item.id !== id);

  writeStorage(STORAGE.evidence, records);
  renderEvidence();
}

// ==========================================
// 10. SCAM EXPLAINER
// ==========================================

const scamExplanations = {
  upi: {
    title: "UPI Payment Scam",
    explanation: "Fraudsters may send fake collect requests, trick users into scanning QR codes or falsely claim that a PIN is needed to receive money.",
    advice: "Check the transaction details carefully. Enter your UPI PIN only when you intend to authorize a debit."
  },

  otp: {
    title: "OTP Theft",
    explanation: "Scammers may impersonate bank representatives and persuade victims to reveal one-time passwords.",
    advice: "Never share an OTP with anyone, even if they claim to be from your bank."
  },

  phishing: {
    title: "Phishing Link",
    explanation: "Fraudsters create fake websites that imitate legitimate banking or payment services to steal personal information.",
    advice: "Avoid unexpected links. Visit official websites by entering their known addresses yourself."
  },

  bank: {
    title: "Fake Bank Message",
    explanation: "Scammers send messages pretending to be banks. They may threaten account suspension or request sensitive information.",
    advice: "Verify the message through your official bank application or verified customer support."
  },

  kyc: {
    title: "Fake KYC Update",
    explanation: "Fraudsters use fake KYC notifications to convince victims to submit sensitive details through fraudulent websites.",
    advice: "Never submit banking information through unexpected KYC links. Contact your bank directly."
  }
};

function explainScam() {
  const type = $("scamType").value;
  const scam = scamExplanations[type];

  if (!scam) return;

  const result = $("explainResult");

  result.style.display = "block";

  result.innerHTML = `
    <h3>${escapeHTML(scam.title)}</h3>
    <p>${escapeHTML(scam.explanation)}</p>
    <br>
    <b>How to Stay Safe:</b>
    <p>${escapeHTML(scam.advice)}</p>
  `;
}

// ==========================================
// 11. MULTILINGUAL SUPPORT
// ==========================================

const translations = {
  en: {
    logo: "🛡️ Fraud Shield",
    title: "Fraud Shield",
    heading: "AI-Powered Digital Banking Fraud Prevention",
    tagline: "Detect. Prevent. Stay Safe.",
    getStarted: "Get Started →",
    explore: "Explore Features",
    features: "Our Powerful Features",
    subtitle: "Smart digital safety tools designed to protect everyone."
  },

  kn: {
    logo: "🛡️ ಫ್ರಾಡ್ ಶೀಲ್ಡ್",
    title: "ಫ್ರಾಡ್ ಶೀಲ್ಡ್",
    heading: "AI ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಬ್ಯಾಂಕಿಂಗ್ ವಂಚನೆ ತಡೆಗಟ್ಟುವಿಕೆ",
    tagline: "ಪತ್ತೆಹಚ್ಚಿ. ತಡೆಯಿರಿ. ಸುರಕ್ಷಿತವಾಗಿರಿ.",
    getStarted: "ಪ್ರಾರಂಭಿಸಿ →",
    explore: "ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
    features: "ನಮ್ಮ ಪ್ರಮುಖ ವೈಶಿಷ್ಟ್ಯಗಳು",
    subtitle: "ಎಲ್ಲರನ್ನೂ ರಕ್ಷಿಸಲು ಸ್ಮಾರ್ಟ್ ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಾಧನಗಳು."
  },

  hi: {
    logo: "🛡️ फ्रॉड शील्ड",
    title: "फ्रॉड शील्ड",
    heading: "AI आधारित डिजिटल बैंकिंग धोखाधड़ी रोकथाम",
    tagline: "पहचानें। रोकें। सुरक्षित रहें।",
    getStarted: "शुरू करें →",
    explore: "सुविधाएँ देखें",
    features: "हमारी प्रमुख सुविधाएँ",
    subtitle: "सभी की सुरक्षा के लिए स्मार्ट डिजिटल सुरक्षा उपकरण।"
  }
};

function changeLanguage() {
  const language = $("language").value;
  const t = translations[language];

  if (!t) return;

  document.querySelector(".logo").textContent = t.logo;
  document.querySelector(".hero h1").textContent = t.title;
  document.querySelector(".hero h2").textContent = t.heading;

  document.querySelector(".hero-content > p:first-of-type")
    .textContent = t.tagline;

  const buttons = document.querySelectorAll(".hero-content button");

  buttons[0].textContent = t.getStarted;
  buttons[1].textContent = t.explore;

  document.querySelector("#features h2").textContent = t.features;

  document.querySelector("#features .subtitle")
    .textContent = t.subtitle;

  document.documentElement.lang = language;
}

// ==========================================
// 12. INITIALIZE APPLICATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

  showTool();

  renderHistory();

  renderEvidence();

  console.log("Fraud Shield application initialized successfully.");

});
