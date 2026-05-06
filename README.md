# ReqRun with a Vercel Function

Runnable Vercel function example that accepts app input, forwards the OpenAI-compatible request to ReqRun, and returns the durable response.

## What this repo shows

- `POST /api/run` submits work to ReqRun
- `GET /api/requests/:id` fetches durable request status later
- the Vercel function stays thin and does not own retry logic

## Prerequisites

- Node.js 20+
- a ReqRun project API key and signing secret from [https://app.reqrun.com](https://app.reqrun.com)

## Setup

1. Copy the env template:

```bash
cp .env.example .env.local
```

2. Fill in:

```env
REQRUN_API_KEY=REQRUN_LIVE_YOUR_PROJECT_KEY_HERE
REQRUN_SIGNING_SECRET=REQRUN_SIGNING_SECRET_HERE
REQRUN_BASE_URL=https://api.reqrun.com
```

3. Install dependencies:

```bash
npm install
```

4. Run locally:

```bash
npm run dev
```

## Example request

```bash
curl -X POST http://127.0.0.1:3000/api/run \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Explain why serverless functions should return a durable request id.",
    "idempotencyKey": "vercel-demo-001",
    "wait": false
  }'
```

Then check status:

```bash
curl http://127.0.0.1:3000/api/requests/rr_your_request_id_here
```

Hosted ReqRun keys use signed requests. Copy the signing secret when the key is created because it is only shown once.
