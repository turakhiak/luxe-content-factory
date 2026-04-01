import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();

  const keys = db.prepare("SELECT provider, is_active, updated_at FROM api_keys").all();
  const settings = db.prepare("SELECT key, value FROM settings").all();

  const settingsMap = {};
  for (const s of settings) settingsMap[s.key] = s.value;

  // Return keys with masked values (only show last 4 chars)
  const maskedKeys = {};
  const rawKeys = db.prepare("SELECT provider, api_key, is_active FROM api_keys").all();
  for (const k of rawKeys) {
    maskedKeys[k.provider] = {
      masked: k.api_key.length > 4 ? "•".repeat(k.api_key.length - 4) + k.api_key.slice(-4) : "••••",
      is_active: k.is_active,
      has_key: true,
    };
  }

  return Response.json({ keys: maskedKeys, settings: settingsMap });
}

export async function PUT(request) {
  const db = getDb();
  const body = await request.json();
  const { keys, settings } = body;

  if (keys) {
    const upsertKey = db.prepare(`
      INSERT INTO api_keys (provider, api_key, is_active) VALUES (?, ?, 1)
      ON CONFLICT(provider) DO UPDATE SET api_key = excluded.api_key, is_active = 1, updated_at = datetime('now')
    `);
    const deactivate = db.prepare("UPDATE api_keys SET is_active = 0, updated_at = datetime('now') WHERE provider = ?");

    for (const [provider, value] of Object.entries(keys)) {
      if (value === null || value === "") {
        deactivate.run(provider);
      } else if (!value.startsWith("•")) {
        // Only update if it's not a masked value
        upsertKey.run(provider, value);
      }
    }
  }

  if (settings) {
    const upsertSetting = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);
    for (const [k, v] of Object.entries(settings)) {
      upsertSetting.run(k, v);
    }
  }

  return Response.json({ ok: true });
}
