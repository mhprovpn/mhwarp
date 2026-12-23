export default async function handler(req, res) {
  const token = String(req.query.token || "").trim();
  if (!token) {
    return res.status(400).send("Invalid subscription token.");
  }

  const workerSubBase = process.env.WORKER_SUB_URL;
  if (!workerSubBase) {
    return res.status(500).send("WORKER_SUB_URL is not configured.");
  }

  try {
    const upstreamUrl = `${workerSubBase}?token=${encodeURIComponent(token)}`;
    const headers = {};
    if (process.env.SUB_PROXY_SECRET) {
      headers["x-sub-secret"] = process.env.SUB_PROXY_SECRET;
    }

    const upstream = await fetch(upstreamUrl, { headers });
    const body = await upstream.text();

    if (!upstream.ok) {
      return res.status(upstream.status).send(body);
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", 'inline; filename="mhwarp_hiddify.json"');
    res.setHeader("profile-title", "MASQUE-To-Hiddify-AUTO");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(body);
  } catch (err) {
    return res.status(502).send(`Upstream error: ${err.message}`);
  }
}
