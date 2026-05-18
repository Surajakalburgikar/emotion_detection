import Database from "better-sqlite3";

const db = new Database("sentiments.db");

// Initialize Database Schema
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

// Migration: Add 'source' column if it doesn't exist
try {
  db.exec("ALTER TABLE detections ADD COLUMN source TEXT DEFAULT 'gemini'");
} catch (e) {
  // Column likely already exists
}

export default db;
