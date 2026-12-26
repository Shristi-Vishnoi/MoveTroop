// The publishing script bundles the same frontend and crew logic as the local server.
import apply from "./crew.cjs";
const files = __MOVE_ASSETS__;
const random = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) =>
    b.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
const json = (data) =>
  Response.json(data, { headers: { "Cache-Control": "no-store" } });
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === "/sync" && req.method === "POST") {
      if (!req.headers.get("content-type")?.startsWith("application/json"))
        return new Response(null, { status: 415 });
      try {
        const raw = await req.text();
        if (raw.length >= 80000) return json({ error: "Too much data" });
        const params = JSON.parse(raw);
        // Optimistic version guard prevents concurrent participants overwriting each other.
        for (let attempt = 0; attempt < 6; attempt++) {
          const row = await env.DB.prepare(
            "SELECT payload, version FROM crews WHERE id=1",
          ).first();
          const db = row ? JSON.parse(row.payload) : { people: {}, rooms: {} };
          const result = apply(db, params, random);
          const updated = JSON.stringify(db);
          if (updated === row?.payload) return json(result);
          const query = row
            ? env.DB.prepare(
                "UPDATE crews SET payload=?, version=version+1 WHERE id=1 AND version=?",
              ).bind(updated, row.version)
            : env.DB.prepare(
                "INSERT OR IGNORE INTO crews (id,payload,version) VALUES (1,?,1)",
              ).bind(updated);
          if ((await query.run()).meta.changes) return json(result);
        }
        return json({ error: "Crew is busy. Try again shortly." });
      } catch (e) {
        return json({
          error: /^(Choose|Check|Join|This crew|Buddy|Invitation|Request)/.test(
            e.message,
          )
            ? e.message
            : "Could not sync. Try again.",
        });
      }
    }
    const key = path === "/" ? "/index.html" : path;
    if (!Object.hasOwn(files, key))
      return new Response("Not found", { status: 404 });
    const [type, data] = files[key];
    return new Response(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": type,
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  },
};
