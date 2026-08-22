## TypeScript Rules
- NEVER use non-existent properties on types — always Read the type definition first before writing code that references object properties
- When passing IDs to API calls, verify the expected format (UUID vs slug vs integer) by reading the backend route handler first
- Run `tsc --noEmit` after every batch of edits to catch type errors before moving on

## Before Implementing Features
- Read the relevant API route handler and schema to understand expected request/response shapes before writing frontend code
- When migrating from mock data to real APIs, verify auth headers, request body schemas, and response types against the actual backend implementation first
- Confirm the correct import path for internal utilities (e.g., use local winston logger, not better-auth logger)

## Scoping Rules
- Do NOT make changes beyond what was explicitly requested — if you spot something unrelated, mention it but don't change it
- For large refactors (e.g., type unification, dead code removal), work in small batches and checkpoint with the user before continuing to the next batch
- When auditing a page/feature, only modify files directly related to the requested scope

## Context Window Management
- For multi-phase implementations (e.g., 9+ milestones, 10+ sub-tasks), break work into sessions of 3-4 tasks max
- After completing each major task, summarize progress so a follow-up session can resume
- Use /compact proactively between unrelated sub-tasks rather than waiting for context exhaustion