import { Router } from "express";
import db from "./db";
import { detectSchema, DetectionResult } from "./schemas";
import { analyzeWithGeminiChain } from "./ai";
import { analyzeLocally } from "./ml";

const router = Router();

router.post("/detect", async (req, res) => {
  try {
    const { text, userApiKey, engine } = detectSchema.parse(req.body);
    let result: DetectionResult;
    let usedSource: string;

    if (engine === 'local') {
      result = await analyzeLocally(text);
      usedSource = 'transformer';
    } else if (engine === 'gemini') {
      result = await analyzeWithGeminiChain(text, userApiKey);
      usedSource = 'gemini';
    } else {
      // Auto Mode
      try {
        result = await analyzeWithGeminiChain(text, userApiKey);
        usedSource = 'gemini';
      } catch (err) {
        console.warn("Gemini fallthrough:", err);
        result = await analyzeLocally(text);
        usedSource = 'transformer';
      }
    }

    const stmt = db.prepare('INSERT INTO detections (text, emotion, score, explanation, source) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(text, result.emotion, result.score, result.explanation, usedSource);
    
    res.json({ 
      id: info.lastInsertRowid, 
      ...result, 
      text, 
      source: usedSource 
    });
  } catch (error: any) {
    console.error("Detection error:", error);
    res.status(500).json({ error: error.message });
  }
});

router.get("/history", (req, res) => {
  try {
    const history = db.prepare('SELECT * FROM detections ORDER BY created_at DESC LIMIT 50').all();
    res.json(history);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/history/:id", (req, res) => {
  try {
    db.prepare('DELETE FROM detections WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
