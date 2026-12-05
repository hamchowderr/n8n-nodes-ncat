---
paths: ["nodes/**", "credentials/**", "package.json"]
---
# 0.1.8 compatibility

0.1.8 is on npm and in use. Its workflows must keep working after an upgrade.

- Keep the node `name` (`ncaToolkit`), the credential `name` (`ncaToolkitApi`) and its fields (`apiKey`, `baseUrl`).
- Keep every existing resource and operation `value` and every parameter `name`. Rename only display names and descriptions.
- New fields are optional, or get a default that sends nothing, so old workflows send the same body as before.
- A change that would alter what an existing workflow sends needs a new node version (`.agents/versioning.md`), not an edit to version 1.
