import { getDb } from "@/lib/db";

// Returns the actual API key — only accessible from localhost
export async function GET(request, { params }) {
  const db = getDb();
  const { provider } = await params;

  const row = db.prepare("SELECT api_key FROM api_keys WHERE provider = ? AND is_active = 1").get(provider);
  if (!row) return Response.json({ error: "key not found" }, { status: 404 });

  return Response.json({ provider, api_key: row.api_key });
}
