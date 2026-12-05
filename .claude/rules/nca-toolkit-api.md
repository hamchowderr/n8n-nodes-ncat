---
paths: ["nodes/**", "credentials/**", "test/**", "docs/research/**"]
---
# NCA Toolkit API facts

Full detail: `docs/research/nca-toolkit-api.md`. Add each newly verified quirk below, with the date and how it was verified.

- Auth: `X-API-Key` header. Credential test `GET /v1/toolkit/authenticate`.
- Every answer is an envelope `{ code, id, job_id, response, message, ... }`; the result is `response`.
- Without `webhook_url` a request runs synchronously; with it the toolkit answers 202 and POSTs the envelope to the URL when done. `id` is echoed back.
- Schemas refuse unknown keys; send only listed keys, and leave empty optional fields out.
- Verified quirks:
  - `GET /v1/toolkit/authenticate` answers 200 with `response: "Authorized"` (live on media.otakusolutions.io, build 219, 2026-12-05).
