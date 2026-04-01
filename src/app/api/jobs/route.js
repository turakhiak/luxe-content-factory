import { getDb } from "@/lib/db";

export async function GET(request) {
  const db = getDb();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let jobs;
  if (status && status !== "all") {
    jobs = db.prepare("SELECT * FROM jobs WHERE status = ? ORDER BY created_at DESC").all(status);
  } else {
    jobs = db.prepare("SELECT * FROM jobs ORDER BY created_at DESC").all();
  }

  const parsed = jobs.map((j) => ({
    ...j,
    providers: JSON.parse(j.providers || "{}"),
    supplied_assets: JSON.parse(j.supplied_assets || "{}"),
    output_paths: JSON.parse(j.output_paths || "{}"),
  }));

  return Response.json(parsed);
}

export async function POST(request) {
  const db = getDb();
  const body = await request.json();
  const { title, format, mode, topic, style, providers, supplied_assets } = body;

  if (!title || !format) {
    return Response.json({ error: "title and format are required" }, { status: 400 });
  }

  const stmt = db.prepare(`
    INSERT INTO jobs (title, format, mode, topic, style, providers, supplied_assets)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    title,
    format || "Reel",
    mode || "on-demand",
    topic || title,
    style || "snarky-insider",
    JSON.stringify(providers || {}),
    JSON.stringify(supplied_assets || {})
  );

  const job = db.prepare("SELECT * FROM jobs WHERE id = ?").get(result.lastInsertRowid);

  return Response.json({
    ...job,
    providers: JSON.parse(job.providers),
    supplied_assets: JSON.parse(job.supplied_assets),
    output_paths: JSON.parse(job.output_paths || "{}"),
  }, { status: 201 });
}
