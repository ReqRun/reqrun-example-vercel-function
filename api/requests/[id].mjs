function json(res, status, body) {
  res.status(status).setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body, null, 2));
}

function getReqRunBaseUrl() {
  return (process.env.REQRUN_BASE_URL || "https://api.reqrun.com").trim();
}

function getReqRunApiKey() {
  const apiKey = (process.env.REQRUN_API_KEY || "").trim();

  if (!apiKey) {
    throw new Error("Missing REQRUN_API_KEY. Copy .env.example to .env and add your project key.");
  }

  return apiKey;
}

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      return json(res, 405, {
        error: {
          message: "Method not allowed",
          type: "invalid_request",
          code: "method_not_allowed",
        },
      });
    }

    const requestId = req.query.id;

    const response = await fetch(`${getReqRunBaseUrl()}/v1/requests/${requestId}`, {
      headers: {
        Authorization: `Bearer ${getReqRunApiKey()}`,
      },
    });

    const payload = await response.json();
    return json(res, response.status, payload);
  } catch (error) {
    return json(res, 500, {
      error: {
        message: error instanceof Error ? error.message : "Unknown error",
        type: "server_error",
        code: "vercel_status_failed",
      },
    });
  }
}
