// Stores each game as one JSON blob in Redis (Upstash), keyed by its 4-letter code.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) return res.status(500).json({ error: "Redis is not connected to this project" });
  const code = String(req.query.code || "").toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) return res.status(400).json({ error: "bad code" });
  try {
    if (req.method === "GET") {
      const v = await redis(["GET", "tc:" + code]);
      if (!v) return res.status(404).json({ error: "not found" });
      return res.status(200).json(JSON.parse(v));
    }
    if (req.method === "PUT") {
      const s = req.body;
      const text = JSON.stringify(s);
      if (!s || !Array.isArray(s.b) || s.b.length !== 144 || !Array.isArray(s.seats) || text.length > 20000)
        return res.status(400).json({ error: "bad game" });
      await redis(["SET", "tc:" + code, text, "EX", 86400]); // games expire after 24h
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "server error" });
  }
};
