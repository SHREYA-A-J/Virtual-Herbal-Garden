// server.js - Stable version using OpenAI HTTP API

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Health route
app.get("/", (req, res) => {
  res.send("Herbal Chatbot API is running ✅");
});

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ reply: "No message provided." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `
You are an assistant for a "Virtual Herbal Garden" website.
Answer only about plants, gardening, Ayurveda uses, soil, watering, benefits & precautions.
If user asks about diseases, give general guidance and say “not medical advice”.
If user asks off-topic, gently guide back to herbal topics.
Keep answers simple and student-friendly.
            `.trim()
          },
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ reply: "AI service error: " + data.error.message });
    }

    const aiReply = data.choices?.[0]?.message?.content || "I couldn't think of a reply.";
    res.json({ reply: aiReply });

  } catch (err) {
    res.status(500).json({ reply: "AI service error: " + err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Herbal Chatbot API listening on http://localhost:${PORT}`);
});
