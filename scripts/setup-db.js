const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "factory.db");

// Ensure data directory exists
const fs = require("fs");
fs.mkdirSync(path.join(__dirname, "..", "data"), { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    format TEXT NOT NULL CHECK(format IN ('Reel', 'YT Short', 'YT Long')),
    mode TEXT NOT NULL CHECK(mode IN ('autopilot', 'co-pilot', 'on-demand')),
    status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued', 'generating', 'review', 'published', 'failed')),
    step INTEGER NOT NULL DEFAULT 0,
    human_step INTEGER,
    topic TEXT,
    style TEXT DEFAULT 'snarky-insider',
    providers TEXT NOT NULL DEFAULT '{}',
    supplied_assets TEXT DEFAULT '{}',
    output_paths TEXT DEFAULT '{}',
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS api_keys (
    provider TEXT PRIMARY KEY,
    api_key TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
  CREATE INDEX IF NOT EXISTS idx_jobs_created ON jobs(created_at DESC);
`);

// Insert default settings
const upsert = db.prepare(`
  INSERT INTO settings (key, value) VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
`);

const defaults = {
  default_llm: "gemini",
  default_video: "veo-fast",
  default_image: "nano-banana",
  default_tts: "azure-tts",
  default_news: "gemini-search",
  default_publish: "",
};

for (const [k, v] of Object.entries(defaults)) {
  upsert.run(k, v);
}

console.log("Database created at", DB_PATH);
console.log("Default settings initialized.");
db.close();
