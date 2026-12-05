# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is an n8n community node starter repository for building custom n8n integrations. It includes example nodes demonstrating both imperative and declarative coding styles for n8n node development.

## Prerequisites

- Node.js v22 or higher
- All development happens through the `@n8n/node-cli` which is included as a dev dependency

## Essential Commands

### Development
```bash
npm run dev          # Start n8n with hot reload (runs n8n-node dev)
npm run build        # Compile TypeScript to dist/ for production
npm run build:watch  # Build with watch mode enabled
```

### Code Quality
```bash
npm run lint         # Check code with n8n linter
npm run lint:fix     # Auto-fix linting issues
```

### Publishing
```bash
npm run release      # Create a new release
npm publish          # Publish to npm (after build)
```

## Architecture

### Two Node Implementation Styles

1. **Imperative Style** (`nodes/Example/Example.node.ts`)
   - Implements custom `execute()` method
   - Manual handling of input/output data
   - Direct control over all logic
   - Use when you need complex custom behavior

2. **Declarative Style** (`nodes/GithubIssues/GithubIssues.node.ts`) - **RECOMMENDED**
   - Low-code approach for HTTP API integrations
   - Define operations in node description with `routing` property
   - No `execute()` method needed - n8n handles requests automatically
   - Request/response logic handled by framework
   - Significantly less boilerplate

### Declarative Node Structure

The declarative approach organizes nodes into:

```
nodes/
  NodeName/
    NodeName.node.ts          # Main node file with description
    resources/                # Resource definitions
      resourceName/
        index.ts              # Exports all operations for resource
        get.ts                # Individual operation definitions
        getAll.ts
        create.ts
    listSearch/               # Dynamic dropdown functions
      getRepositories.ts
    shared/
      descriptions.ts         # Reusable field definitions
      transport.ts            # API request helper functions
      utils.ts
```

### Key Declarative Concepts

**Routing in Operation Definitions:**
Operations define HTTP requests inline using `routing.request`:
```typescript
{
  name: 'Get',
  value: 'get',
  routing: {
    request: {
      method: 'GET',
      url: '=/repos/{{$parameter.owner}}/{{$parameter.repository}}/issues/{{$parameter.issue}}',
    },
  },
}
```

**Routing in Field Definitions:**
Fields map to request body/query params using `routing.send`:
```typescript
{
  displayName: 'Title',
  name: 'title',
  type: 'string',
  routing: {
    send: {
      type: 'body',        // or 'query'
      property: 'title',
    },
  },
}
```

**List Search Methods:**
Dynamic dropdowns use `listSearch` methods for autocomplete:
```typescript
methods = {
  listSearch: {
    getRepositories,  // Function that returns INodeListSearchResult
    getUsers,
  },
};
```

### Credentials

Two credential types are included:
- `GithubIssuesApi.credentials.ts` - Personal Access Token auth
- `GithubIssuesOAuth2Api.credentials.ts` - OAuth2 flow

Credentials implement:
- `authenticate` property for adding auth headers/params
- `test` request to validate credentials
- Conditional display based on authentication parameter

### Package Registration

All nodes and credentials must be registered in `package.json`:
```json
{
  "n8n": {
    "credentials": ["dist/credentials/FileName.credentials.js"],
    "nodes": ["dist/nodes/NodeName/NodeName.node.js"]
  }
}
```

### TypeScript Configuration

- Compiles to CommonJS (`module: "commonjs"`)
- Target: ES2019
- Strict mode enabled
- Output to `dist/` directory
- Includes credentials and nodes directories

## Development Workflow

1. **Modify or create nodes** in `nodes/` directory
2. **Run `npm run dev`** to test in n8n (http://localhost:5678)
3. **Use declarative style** for HTTP API nodes when possible
4. **Lint before committing** with `npm run lint:fix`
5. **Build** with `npm run build` before publishing
6. **Update `package.json`** with node registrations and metadata

## Node Development Guidelines

- Use declarative routing for HTTP APIs to minimize code
- Organize complex nodes by resource and operation
- Implement `listSearch` methods for dynamic dropdowns
- Share common field descriptions in `shared/descriptions.ts`
- Handle authentication conditionally via `displayOptions`
- Set `requestDefaults` in node description for base URL and headers
- Package names must start with `n8n-nodes-`
- Include `n8n-community-node-package` keyword for discoverability


<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:1105d646 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->
