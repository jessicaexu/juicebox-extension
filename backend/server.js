import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/analyze", async (req, res) => {
  console.log('received', req)
  const { title, url, pageText } = req.body || {};
  return res.status(200).json({ result: "Hello world"});

  if (!pageText || typeof pageText !== "string") {
    return res.status(400).json({ error: "Missing pageText" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "OPENAI_API_KEY is not set" });
  }


  try {
    const trimmedText = pageText.slice(0, 12000);

    const completion = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You summarize webpage content for users of a Chrome extension. Keep it concise and useful."
        },
        {
          role: "user",
          content: `Analyze this webpage and provide:
1) A 3-bullet summary
2) Key action items
3) Important risks/unknowns

Page title: ${title || "Unknown"}
Page url: ${url || "Unknown"}
Page content:
${trimmedText}`
        }
      ]
    });

    const resultText = completion.output_text || "No response generated.";
    return res.json({ result: resultText });
  } catch (error) {
    console.error("OpenAI request failed:", error);
    return res.status(500).json({ error: "Failed to analyze page content" });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
