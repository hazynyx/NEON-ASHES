---
trigger: always_on
---

# Commit Every Small Change (Micro-Commit Rule)

Always commit every small, self-contained change immediately rather than accumulating edits across multiple files or waiting to create one large commit at the end.

## Required Git Workflow

1. **Commit After Each Small Unit of Work:**
   - As soon as you finish a single logical edit (for example: creating one file, adding one helper or UI modal, wiring one handler, updating one config/doc, fixing one bug, or adding one test), stage only the file(s) for that specific change and commit right away.
   - Never batch unrelated modifications across subsystems or multiple mission steps into a single monolithic commit. Split multi-step work into a granular stream of small, atomic commits.

2. **Stage Explicitly & Keep Commits Clean:**
   - Stage specific file paths (`git add <path>...`) when multiple changes are in flight so each commit isolates one clear change.
   - Use Conventional Commit messages (`feat(...)`, `fix(...)`, `refactor(...)`, `test(...)`, `docs(...)`, `chore(...)`) describing the exact small change.
   - Run a quick TypeScript check (`npx tsc --noEmit`) when committing TypeScript edits so broken code is never committed; commit docs, rules, config, and tests immediately as their own micro-commits.

3. **Push Without Squashing:**
   - Preserve the full sequence of small commits when pushing to `origin/main` — never squash or combine them into one big commit.
