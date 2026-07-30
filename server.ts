import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client server-side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error("Failed to initialize Gemini AI client:", err);
  }
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Kudi Fintech API Engine", time: new Date().toISOString() });
});

// Bank Verification Lookup Simulation API
app.post("/api/bank/verify", (req, res) => {
  const { bankCode, accountNumber } = req.body;
  if (!accountNumber || accountNumber.length !== 10) {
    return res.status(400).json({ error: "Invalid 10-digit account number" });
  }

  const names = [
    "Adebayo Chukwuma Nnamdi",
    "Fatima Abubakar Dangote",
    "Sodiq Ogunleye Olamilekan",
    "Amina Babangida Bello",
    "Chinedu Emmanuel Okonkwo",
    "Blessing Temitope Johnson",
  ];

  // Hash account number to get consistent name
  const hash = accountNumber.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
  const selectedName = names[hash % names.length];

  return res.json({
    accountNumber,
    bankCode: bankCode || "058",
    accountName: selectedName,
    status: "VERIFIED",
    bvnMasked: "221****9821"
  });
});

// BVN / NIN KYC Verification API
app.post("/api/bvn/verify", (req, res) => {
  const { bvn, nin, phoneNumber } = req.body;
  if ((!bvn || bvn.length !== 11) && (!nin || nin.length !== 11)) {
    return res.status(400).json({ error: "BVN or NIN must be an 11-digit number" });
  }

  return res.json({
    verified: true,
    bvnVerified: Boolean(bvn && bvn.length === 11),
    ninVerified: Boolean(nin && nin.length === 11),
    tierUnlocked: "Tier 3 (L3 Pro)",
    dailyLimit: 5000000,
    maxBalance: "Unlimited",
    fullName: "Sodiq Ogunleye Olamilekan",
    dob: "1994-08-14",
    verifiedAt: new Date().toISOString(),
  });
});

// AI Financial Coach API route using Gemini
app.post("/api/ai/coach", async (req, res) => {
  const { userPrompt, currentBalance, monthlySpend, categoryBreakdown, recentTransactions } = req.body;

  if (!ai) {
    // Fallback response if Gemini key is not configured
    return res.json({
      advice: `Based on your recent spending, you've spent ₦${monthlySpend?.toLocaleString() || '142,500'} this month. Your balance is ₦${currentBalance?.toLocaleString() || '485,200'}. Tip: Try allocating 20% into your Kudi SafeBox 15% p.a. savings vault to combat inflation!`,
      healthScore: 88,
      spendingInsight: "Bills & Utilities account for 35% of your outflows. Top-up Airtime with Kudi for 2% instant cashback.",
      suggestedAction: "Lock ₦50,000 in SafeBox for 30 days to earn ₦616 interest."
    });
  }

  try {
    const prompt = `You are "Kudi AI Financial Coach", an expert African fintech advisor built directly into the Kudi Payments App.
    User Context:
    - Current Wallet Balance: ₦${currentBalance || 485200}
    - Total Monthly Spending: ₦${monthlySpend || 142500}
    - Recent Category Breakdown: ${JSON.stringify(categoryBreakdown || { "Transfers": 50000, "Bills": 35000, "Airtime/Data": 15000, "Food & Dining": 25000, "Shopping": 17500 })}
    - Recent Transactions count: ${recentTransactions?.length || 8}

    User Question/Prompt: "${userPrompt || 'Analyze my financial health and give me 3 actionable tips to grow my wealth and save more this month.'}"

    Please respond in JSON format with the following keys:
    1. "advice": A friendly, motivating, 2-3 sentence financial assessment.
    2. "healthScore": A number from 0 to 100 representing their financial wellness score.
    3. "spendingInsight": A key observation about their spending habits or potential leakages.
    4. "suggestedAction": One specific, clear action step (e.g., lock savings, set spending limit, top up airtime for cashback).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const parsed = JSON.parse(resultText);
    return res.json(parsed);
  } catch (err: any) {
    console.error("Gemini AI API error:", err);
    return res.json({
      advice: "Your financial health is strong! You have maintained a healthy buffer in your wallet.",
      healthScore: 85,
      spendingInsight: "Consider setting up automated daily transfers to your 15% p.a. Kudi SafeBox.",
      suggestedAction: "Enable Auto-Save on your daily coffee & bills."
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kudi Fintech Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
