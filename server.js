import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Gemini client init (env variable)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/api/ask", async (req, res) => {
  try {
    const { feature, text, extras } = req.body;

    let userPrompt = text;
    if (feature === "plan" && extras?.examDate) {
      userPrompt += `\nMake a study plan. Exam date: ${extras.examDate}`;
    }
    if (feature === "quiz") {
      userPrompt = `Generate a quiz for: ${text}`;
    }
    if (feature === "notes") {
      userPrompt = `Make short study notes about: ${text}`;
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(userPrompt);

    res.json({ success: true, response: result.response.text() });
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

const port = process.env.PORT || 10000;
app.listen(port, () => {
  console.log(`✅ Gemini Student Helper running on port ${port}`);
});
