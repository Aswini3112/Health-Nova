import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// JSON parse error handler — return 400 instead of crashing the server
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    console.error('Invalid JSON received:', err.message);
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  next(err);
});

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.warn('GEMINI_API_KEY not set — /api/generate will return 500 if called.');

app.post('/api/generate', async (req, res) => {
  const { prompt, conversationHistory, userInput } = req.body || {};
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured on server.' });

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${prompt}\n\nConversation History:\n${conversationHistory}\n\nPatient: "${userInput}"\nDoctor:`,
      config: {
        systemInstruction: prompt,
        temperature: 0.4
      }
    });

    const text = response?.text || null;
    res.json({ text });
  } catch (err) {
    console.error('GenAI error:', err);
    res.status(500).json({ error: 'GenAI error', details: String(err) });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`AI proxy server listening on ${port}`));
