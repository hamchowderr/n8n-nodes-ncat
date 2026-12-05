---
paths: ["nodes/**", "credentials/**", "test/**", "docs/research/**"]
---
# The fork's docs are the source of truth

- The node follows Chowderr's fork, https://github.com/hamchowderr/no-code-architects-toolkit, not the upstream toolkit. Before adding or changing an operation, read that endpoint's page in the fork's `docs/`, its schema in `docs/research/nca-toolkit-routes.json` and the route file. Method, path, required and optional fields, enums, limits and defaults come from there, not from memory.
- n8n parameter `name`s are camelCase, but body keys are the toolkit's exact field names. Enum values are the toolkit's exact strings. Defaults match the toolkit's defaults; an optional field left empty is not sent.
- Schemas refuse unknown keys (`additionalProperties: false`), so never send a key the schema does not list.
- If the docs and the code disagree, the code wins for the node, and the mismatch goes in `docs/research/nca-toolkit-api.md` §5 and a beads issue in the fork's own tracker (prefix `toolkit`). No workarounds in the node.
- When the fork changes, refresh `nca-toolkit-routes.json` (`docs/research/extract-routes.py`) and the inventory table.
