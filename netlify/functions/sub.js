export async function handler(event) {
  const token = (event.queryStringParameters?.token || "").trim();
  if (!token) {
    return {
      statusCode: 400,
      body: "Invalid subscription token."
    };
  }

  const workerSubBase = process.env.WORKER_SUB_URL; // e.g. https://your-worker.workers.dev/sub
  if (!workerSubBase) {
    return {
      statusCode: 500,
      body: "WORKER_SUB_URL is not configured."
    };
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
      return {
        statusCode: upstream.status,
        body
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'inline; filename="mhwarp_hiddify.json"',
        "profile-title": "MASQUE-To-Hiddify-AUTO",
        "Cache-Control": "no-store"
      },
      body
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: `Upstream error: ${err.message}`
    };
  }
}
