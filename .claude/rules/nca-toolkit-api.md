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
  - `/v1/media/transcribe` refuses `max_words_per_line` with 400 "Additional properties are not allowed"; the field is `words_per_line` (live, build 219, 2026-12-05). 0.1.8 sent the wrong key.
  - Caption, concatenate and the other strict routes accept a body made by n8n's RoutingNode only when empty fixedCollections are left out: `replace: {}` fails the `array` type (schema check, 2026-12-05). 0.1.8 sent them.
  - Video Concatenate with per-video and global transitions is accepted (202, live, 2026-12-05).
