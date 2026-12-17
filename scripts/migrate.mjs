/**
 * Applies supabase/migrations/*.sql in order, once each, tracked in public._nextgen_migrations.
 * Runs on Vercel before `next build` when the Supabase integration provides POSTGRES_URL_NON_POOLING.
 * The connection string is read from the environment only and is never printed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

const url = process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
if (!url) { console.log("[migrate] no database URL — skipped (demo mode)"); process.exit(0); }

const client = new pg.Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/g, ""), ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query("create table if not exists public._nextgen_migrations (name text primary key, applied_at timestamptz default now())");
  await client.query("alter table public._nextgen_migrations enable row level security");
  const done = new Set((await client.query("select name from public._nextgen_migrations")).rows.map((r) => r.name));
  const dir = join(process.cwd(), "supabase", "migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(file)) continue;
    console.log(`[migrate] applying ${file}`);
    await client.query("begin");
    try {
      await client.query(readFileSync(join(dir, file), "utf8"));
      await client.query("insert into public._nextgen_migrations (name) values ($1)", [file]);
      await client.query("commit");
    } catch (e) {
      await client.query("rollback");
      console.error(`[migrate] ${file} failed: ${e.message}`);
      process.exit(1);
    }
  }
  console.log("[migrate] up to date");
} finally {
  await client.end();
}
