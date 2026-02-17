import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json({ limit: "2mb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/analyze", async (req, res) => {
  const { title, url, companiesDict } = req.body || {};
  console.log('companiesDict', companiesDict)
  if (!companiesDict || typeof companiesDict !== "object") {
    return res.status(400).json({ error: "Missing companiesDict" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "OPENAI_API_KEY is not set" });
  }
  try {
    
    const completion = await openai.responses.create({
      model: "gpt-5",
      reasoning: {
        effort: 'low',
      },
      input: [
        {
          role: "system",
          content:
            `Your job is to inform the user what each company of the input dict does. If they make hardware products, describe to the user what products they make and approximate annual volumes of the products. You should output a json that has the same keys as the input, with the value being a description of what the company does and the product(s) they make.
            
            Your output format is: {
              [company_name]: {
                description: string
                products: {
                  name: string
                  description: string
                  annualQuantity: string
                }[]
            }`
        },
        {
          role: "user",
          content: `${JSON.stringify(companiesDict)}`
        }
      ]
    });

    let resultText = completion.output_text;
    let success = true
    if (!resultText) {
      resultText = "No text generated"
      success = false
    }
    console.log('result Text', resultText)
    return res.json({ result: resultText, success });
  } catch (error) {
    console.error("OpenAI request failed:", error);
    return res.status(500).json({ error: "Failed to analyze page content" });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
