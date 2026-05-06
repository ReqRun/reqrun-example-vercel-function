import crypto from "node:crypto";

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

function getReqRunSigningSecret() {
  const signingSecret = (process.env.REQRUN_SIGNING_SECRET || "").trim();

  if (!signingSecret) {
    throw new Error("Missing REQRUN_SIGNING_SECRET. Copy .env.example to .env.local and add the signing secret shown when you created the key.");
  }

  return signingSecret;
}

function getSignedReqRunHeaders(path, method, bodyString = "") {
  const timestamp = new Date().toISOString();
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const bodyHash = crypto.createHash("sha256").update(bodyString).digest("hex");
  const signaturePayload = [method, path, timestamp, nonce, bodyHash].join("\n");
  const signature = crypto.createHmac("sha256", getReqRunSigningSecret()).update(signaturePayload).digest("hex");

  return {
    Authorization: `Bearer ${getReqRunApiKey()}`,
    "X-ReqRun-Timestamp": timestamp,
    "X-ReqRun-Nonce": nonce,
    "X-ReqRun-Signature": `v1=${signature}`,
  };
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

    const path = `/v1/requests/${requestId}`;
    const response = await fetch(`${getReqRunBaseUrl()}${path}`, {
      headers: {
        ...getSignedReqRunHeaders(path, "GET"),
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
