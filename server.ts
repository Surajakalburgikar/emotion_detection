import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import Database from "better-sqlite3";
import { z } from "zod";
import { env, pipeline } from "@xenova/transformers";

// Configuration for Transformers.js
// NOTE: Set allowRemoteModels to true to allow downloading the real ML model (approx 250MB).
// If downloads fail or are prohibited, the keyword-based fallback will be used.
env.allowRemoteModels = true; 
env.allowLocalModels = false;

// Initialize Database
const db = new Database("sentiments.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS detections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    emotion TEXT NOT NULL,
    score REAL,
    explanation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add 'source' column if it doesn't exist
try {
  db.exec("ALTER TABLE detections ADD COLUMN source TEXT DEFAULT 'gemini'");
} catch (e) {
  // Column likely already exists
}

// Local ML Setup
let classifier: any = null;
async function getClassifier() {
  if (!classifier) {
    try {
      console.log("Attempting to load local ML model...");
      classifier = await pipeline('text-classification', 'Xenova/distilbert-base-uncased-emotion');
      console.log("Local ML model loaded successfully.");
    } catch (err) {
      console.warn("ML model download blocked or failed. Using keyword-based fallback for local mode.");
      
      // Enhanced keyword-based fallback
      classifier = async (text: string) => {
        const lower = text.toLowerCase().replace(/[.,!?;:]/g, ' ');
        const words = lower.split(/\s+/).filter(w => w.length > 0);
        
        const emotionData: Record<string, { keywords: string[], score: number }> = {
          joy: {
            keywords: ['happy', 'joy', 'excited', 'love', 'wonderful', 'great', 'good', 'smile', 'laugh', 'delighted', 'cheerful', 'glad', 'pleased', 'content', 'ecstatic', 'blissful', 'radiant', 'jubilant', 'satisfied', 'amazing', 'awesome', 'brilliant', 'fantastic', 'adore', 'celebrate', 'victory', 'lucky', 'win', 'heavenly', 'fun', 'kind', 'friend'],
            score: 0
          },
          sadness: {
            keywords: ['sad', 'unhappy', 'cry', 'depressed', 'gloomy', 'sorry', 'pain', 'sorrowful', 'dejected', 'miserable', 'heartbroken', 'mournful', 'tearful', 'weeping', 'lonely', 'blue', 'hopeless', 'regret', 'grief', 'mourn', 'loss', 'death', 'failure', 'bad', 'worst', 'hurt', 'tear'],
            score: 0
          },
          anger: {
            keywords: ['angry', 'mad', 'hate', 'furious', 'annoyed', 'kill', 'stop', 'enraged', 'irate', 'irritated', 'vexed', 'resentful', 'loathe', 'despise', 'attack', 'punch', 'aggressive', 'hostility', 'rage', 'temper', 'insane', 'sick', 'frustrated', 'offend', 'provoke'],
            score: 0
          },
          fear: {
            keywords: ['scared', 'afraid', 'terrified', 'ghost', 'danger', 'horror', 'frightened', 'fearful', 'panicking', 'anxious', 'worried', 'nervous', 'dread', 'terror', 'threat', 'escape', 'hide', 'creepy', 'scary', 'spooky', 'unsettling', 'panic'],
            score: 0
          },
          surprise: {
            keywords: ['wow', 'surprise', 'amazing', 'unbelievable', 'shock', 'astonished', 'stunned', 'wonder', 'incredible', 'unexpected', 'miracle', 'omg', 'holy', 'sudden', 'reveal', 'strange', 'weird'],
            score: 0
          },
          disgust: {
            keywords: ['disgusted', 'revolted', 'repulsed', 'gross', 'nasty', 'yuck', 'ew', 'foul', 'vile', 'loathsome', 'abhorrent', 'distasteful', 'repel', 'stink', 'smell', 'garbage', 'trash', 'rotten', 'filthy'],
            score: 0
          }
        };

        const negations = ['not', 'no', 'never', 'none', "don't", 'didnt', 'wont', 'cant', 'hardly'];
        for (let i = 0; i < words.length; i++) {
          const word = words[i];
          const isNegated = i > 0 && negations.some(neg => words[i-1].includes(neg));
          for (const [emotion, data] of Object.entries(emotionData)) {
            if (data.keywords.includes(word)) {
              data.score += isNegated ? 0.3 : 1.0;
            }
          }
        }

        let topEmotion = 'neutral';
        let topScore = 0;
        for (const [emotion, data] of Object.entries(emotionData)) {
          if (data.score > topScore) { topScore = data.score; topEmotion = emotion; }
        }

        const confidence = topEmotion === 'neutral' ? 0.4 : Math.min(0.85, 0.4 + (topScore * 0.12));
        return [{ label: topEmotion, score: confidence }];
      };
    }
  }
  return classifier;
}

const emotionLabelMap: Record<string, string> = {
  'LABEL_0': 'Sadness', 'LABEL_1': 'Happiness', 'LABEL_2': 'Happiness', 
  'LABEL_3': 'Anger', 'LABEL_4': 'Fear', 'LABEL_5': 'Surprise',
  'sadness': 'Sadness', 'joy': 'Happiness', 'love': 'Happiness',
  'anger': 'Anger', 'fear': 'Fear', 'surprise': 'Surprise', 'disgust': 'Disgust', 'neutral': 'Neutral'
};

const detectSchema = z.object({
  text: z.string().min(1, "Text is too short").max(1000, "Text exceeds 1000 character limit"),
  userApiKey: z.string().optional(),
  engine: z.enum(["auto", "gemini", "local"]).optional().default("auto")
});

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post("/api/detect", async (req, res) => {
    try {
      const { text, userApiKey, engine } = detectSchema.parse(req.body);
      let result;
      let usedSource = 'gemini';

      const useLocal = async () => {
        const localClassifier = await getClassifier();
        const outputs = await localClassifier(text);
        const topResult = outputs[0];
        return {
          emotion: emotionLabelMap[topResult.label] || 'Neutral',
          score: topResult.score,
          explanation: "Local analysis engine.",
          source: 'transformer'
        };
      };

      const useGemini = async () => {
        const key = userApiKey || process.env.GEMINI_API_KEY;
        if (!key) throw new Error("API Key missing");

        const client = new GoogleGenAI({ apiKey: key, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
        const response = await client.models.generateContent({
          model: "gemini-1.5-flash",
          contents: `Analyze: "${text}"\nDetect primary emotion. Respond ONLY: {"emotion": "Happiness|Sadness|Anger|Surprise|Fear|Disgust|Neutral", "score": float, "explanation": "string"}`,
          config: { responseMimeType: "application/json" }
        });

        if (!response.text) throw new Error("Empty AI response");
        return { ...JSON.parse(response.text), source: 'gemini' };
      };

      if (engine === 'local') {
        result = await useLocal();
        usedSource = 'transformer';
      } else if (engine === 'gemini') {
        result = await useGemini();
        usedSource = 'gemini';
      } else {
        try {
          result = await useGemini();
          usedSource = 'gemini';
        } catch (err) {
          console.warn("Gemini fallthrough:", err);
          result = await useLocal();
          usedSource = 'transformer';
        }
      }
      
      const stmt = db.prepare('INSERT INTO detections (text, emotion, score, explanation, source) VALUES (?, ?, ?, ?, ?)');
      const info = stmt.run(text, result.emotion, result.score, result.explanation, usedSource);
      res.json({ id: info.lastInsertRowid, ...result, text, source: usedSource });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/history", (req, res) => {
    res.json(db.prepare('SELECT * FROM detections ORDER BY created_at DESC LIMIT 50').all());
  });

  app.delete("/api/history/:id", (req, res) => {
    db.prepare('DELETE FROM detections WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(3000, "0.0.0.0", () => console.log("Server running on port 3000"));
}

startServer();
