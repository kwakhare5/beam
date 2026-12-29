# AGENTS.md - <Project name>

Global rules: follow `C:\Users\kwakh\.agents\AGENTS.md` first. This file adds project facts and stricter constraints only; do not repeat global rules here.

## What this is
- One line: what it does and who uses it.
- Out of scope: `<non-goals for v1>`

## Stack and commands
- Stack: `<language, framework, database, hosting>`
- Install: `<cmd>`
- Dev server: `<cmd>` (port `<port>`)
- Test: `<cmd>`
- Lint / typecheck: `<cmd>`
- Build: `<cmd>`
- Database / seed: `<cmd>` (if applicable)
- Env vars needed (names only, no secrets): `<VAR_ONE, VAR_TWO>`

## Specialist skills
- Load from `C:\Users\kwakh\.agents\docs\skill-index.md` -> `C:\Users\kwakh\.agents\library\` when working in this repo:
  - UI / styling: `<e.g. shadcn, frontend-ui-engineering, design-taste-frontend, accessibility-engineering>`
  - Stack / domain: `<e.g. vercel-react-best-practices, supabase, supabase-postgres-best-practices>`
- Missing capability: check `C:\Users\kwakh\.agents\skills\`, then `C:\Users\kwakh\.agents\docs\skill-index.md` (`library\`). Only search external skills (`find-skills`) and ask before installing anything.

## Project rules and invariants
- Data / domain contracts: `<invariants and gotchas that prevent breakages>`
- Compatibility / migrations: `<e.g. never edit applied migrations>`
- Error / missing-env behavior: `<fail loud on missing config, etc.>`

## Verification
- Automated checks: `<exact test, typecheck, lint, and build commands>`
- Project verification skill (optional): `<project>\.agents\skills\verify-<project>\`, generated via `C:\Users\kwakh\.agents\library\verify-and-audit\create-verification-skill` and maintained via `C:\Users\kwakh\.agents\library\verify-and-audit\maintain-verification-skill`.
- Exercise changed behavior directly and report exact commands and output.

## Project stops
- Extra stops on top of global approval limits (e.g., `<never touch prod DB / payment API>`).

## Folder map and doc map
- `<path>/`: `<what lives here>`
- Docs present: `<list only files that exist, e.g. PRD.md, ARCHITECTURE.md, DESIGN.md, docs/adr/>`
