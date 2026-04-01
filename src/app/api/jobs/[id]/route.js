import { getDb } from "@/lib/db";

export async function GET(request, { params }) {
  const db = getDb();
  const { id } = await params;
  const job = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
  if (!job) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({
    ...job,
    providers: JSON.parse(job.providers || "{}"),
    supplied_assets: JSON.parse(job.supplied_assets || "{}"),
    output_paths: JSON.parse(job.output_paths || "{}"),
  });
}

export async function PUT(request, { params }) {
  const db = getDb();
  const { id } = await params;
  const body = await request.json();

  const fields = [];
  const values = [];

  for (const [key, val] of Object.entries(body)) {
    if (["status", "step", "human_step", "error", "title", "style"].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
    if (["providers", "supplied_assets", "output_paths"].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(JSON.stringify(val));
    }
  }

  if (fields.length === 0) return Response.json({ error: "no valid fields" }, { status: 400 });

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE jobs SET ${fields.join(", ")} WHERE id = ?`).run(...values);
  const job = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);

  return Response.json({
    ...job,
    providers: JSON.parse(job.providers || "{}"),
    supplied_assets: JSON.parse(job.supplied_assets || "{}"),
    output_paths: JSON.parse(job.output_paths || "{}"),
  });
}

export async function DELETE(request, { params }) {
  const db = getDb();
  const { id } = await params;
  db.prepare("DELETE FROM jobs WHERE id = ?").run(id);
  return Response.json({ ok: true });
}
