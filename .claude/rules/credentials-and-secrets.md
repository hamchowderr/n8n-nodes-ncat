---
paths: ["credentials/**", "nodes/**", "test/**", ".github/**"]
---
# Credentials and secrets

- One credential, `ncaToolkitApi` (class `NcaToolkitApi`): `apiKey` (password field) and `baseUrl`. Its `test` is `GET /v1/toolkit/authenticate`. `documentationUrl` points at the README's credential section. Keep the internal names: 0.1.8 workflows reference them.
- Authentication is applied only by the credential (`X-API-Key` header). Never build auth headers in node code.
- Node code never reads environment variables or the filesystem; everything comes from parameters and credentials.
- No secrets in code, tests, fixtures, the README or commits. Fixtures use obviously fake values (`test-key-000`).
- Live testing: Chowderr's toolkit at `https://media.otakusolutions.io` (Coolify service "NCA Toolkit"). It is normally stopped; start it only with Chowderr's OK and stop it after. Its `API_KEY` is a Coolify environment variable of that service; never print it.
