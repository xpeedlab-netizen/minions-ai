<!-- BEGIN:nextjs-agent-rules -->
# Next.js & System Rules

This version of Next.js has breaking changes — APIs, conventions, and file structure may differ from training data. Read relevant guides in `node_modules/next/dist/docs/` before writing code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md / CLAUDE.md — Operating Contract & Single Source of Truth

## Session Start Protocol
1. Read `.claude/memory.md`
2. Read `.claude/invariants.md`
3. Identify which feature(s) this task touches → read ONLY those features' `purpose.md` and `rules.md`.
4. If writing or modifying code: read `.claude/standards.md`.

## Before Any Code Change — Blast Radius Declaration
State in your response before editing:
- Files to modify: [...]
- Features affected: [...]
- Invariants that apply: [...]
If a change touches multiple features unexpectedly, pause and confirm design intent.

## Coding Behavior & Pragmatism
- Think before coding: state assumptions clearly; present design choices when ambiguity exists.
- Simplicity & flexibility: write clean, maintainable code. Prefer direct solutions over complex abstractions.
- Surgical edits: touch only what the task requires. Match surrounding code style.
- Goal-driven execution: verify changes using `npm run build` or runtime checks before completing.

## Anti-Refactoring & Scope Safety
- Never refactor, rename, or "clean up" unrelated code outside the task scope. Log observations in `memory.md`.
- Never delete documentation, overwrite assets, or remove comments unprompted.
- Keep instructions flexible: prioritize user goals and pragmatism over rigid pedantry.

## Outreach Scope & Data Isolation Rule
- All outreach datasets, lead directories, engagement logs, and strategy files are isolated in `/outreach/` (including all `.csv` and `.tsv` files).
- These files have NO connection with web development, application logic, UI components, or backend engineering.
- NEVER read or load `/outreach/*` files, `.csv`, or `.tsv` files during development, bug-fixing, or architectural tasks.
- Only read and access these files when specifically performing outreach, lead nurturing, or pipeline tracking tasks.

## Fixed Crew Assets & Integration Rule
- Mascot PNG images in `/public/images/mascots/*.png` are FIXED. Never generate new crew assets or use `.jpg` placeholders.
- Integrations must reflect ServiceTitan, Housecall Pro, Jobber, FieldRoutes, PestPac, and GorillaDesk as the primary field-service list. GoHighLevel may also be named as a sales-side CRM alongside HubSpot, Salesforce, Zoho and Pipedrive (owner-approved 2026-08-29; see invariants.md #5), but must never displace the six above.

## Outreach vs Development Boundary
- All sales, lead lists, CRM tracking, directories, and prospecting data files live exclusively in `/outreach/` (`daily_outreach_engagement_log.*`, `dubai_*`).
- Agents must read files in `/outreach/` ONLY for outreach, sales sprints, lead nurturing, and prospecting tasks.
- Files in `/outreach/` have NO connection with web application development. Never read, reference, import, or load them during development, refactoring, or UI feature tasks.

## Session End Protocol
1. Append ONE single-line entry to `.claude/memory.md` under `## Sessions`:
   `YYYY-MM-DD | <task> | decision: <summary> | changed: <files> | docs: <updated docs> | open: <none/question>`
2. If memory.md exceeds 120 lines, move oldest Session entries to `.claude/archive/memory-YYYY-MM.md`.

## Doc–Code Conflict Rule
If code contradicts docs or invariants, stop and clarify with the user. Never silently guess intent.
