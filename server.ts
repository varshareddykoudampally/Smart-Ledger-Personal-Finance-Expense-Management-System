import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Financial Assistant Chatbot powered by Gemini 3.5 Flash
app.post("/api/assistant", async (req, res) => {
  try {
    const { message, history, financialContext } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: "Gemini API key is not configured. Please open the Secrets panel to add your GEMINI_API_KEY."
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const currency = financialContext?.currency ?? "₹";

    // Provide detailed context of the user's active financial state to Gemini
    const systemInstruction = `
You are a highly professional, encouraging, and intelligent personal Financial Assistant for the Smart Expense Tracker app.
Your mission is to provide personalized, precise, and practical financial guidance, budgeting tips, and savings suggestions.

Here is the user's current live financial context from the app:
- Current Remaining Balance: ${currency}${financialContext?.balance ?? 0}
- Total Income: ${currency}${financialContext?.totalIncome ?? 0}
- Total Expenses: ${currency}${financialContext?.totalExpenses ?? 0}
- Monthly Budget Goal/Limit: ${currency}${financialContext?.monthlyBudget ?? 1000}
- Expense Categories Breakdown: ${JSON.stringify(financialContext?.categoryBreakdown ?? {})}
- Recent Transactions: ${JSON.stringify(financialContext?.recentTransactions ?? [])}

Predefined categories in the app are: Food, Shopping, Travel, Bills, Entertainment, Health, Education, Investments, Others.

When answering:
1. Always reference their actual numbers, balance, highest spending, or transactions if they ask. Mention values using their local currency (${currency}).
2. Offer concrete, realistic recommendations for budgeting and cutting back.
3. Be supportive and clear. Format replies with bullet points or simple markdown to keep them highly readable.
4. Keep answers concise (ideally under 150 words).
`;

    // Map conversation history to Gemini parts
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    // Add current user prompt
    formattedHistory.push({
      role: "user",
      parts: [{ text: message }]
    });

    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
    let lastError: any = null;
    let response: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting Gemini API call with model: ${modelName}`);
        response = await ai.models.generateContent({
          model: modelName,
          contents: formattedHistory,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });
        if (response) {
          console.log(`Successfully received response from model: ${modelName}`);
          break;
        }
      } catch (err: any) {
        console.warn(`Model ${modelName} failed. Error:`, err.message || err);
        lastError = err;
      }
    }

    if (!response) {
      throw lastError || new Error("All available Gemini models are currently busy or unavailable. Please try again in a few moments.");
    }

    const reply = response.text || "I apologize, but I could not formulate a response at this time.";
    res.json({ reply });
  } catch (error: any) {
    console.error("Error in financial assistant API:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with the Financial Assistant." });
  }
});

// Vite middleware or static serving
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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Expense Tracker server running on http://localhost:${PORT}`);
  });
}

startServer();
