# TASK-00005: Set up Shadcn UI via official CLI

**Status:** APPROVED
**Approval note:** Verified merged (PR #6) at merge commit 49915f3; recorded as APPROVED per governance lifecycle rule.
**Phase:** Phase 02 — Baseline Foundation
**Subphase:** 02.2 — Baseline code quality and UI foundation
**Dependencies:** Task 00004 (official Next.js scaffold), Task 00001 (planning and governance baseline)

## Objective

Establish Shadcn UI foundations in the generated application using the official `shadcn` CLI, following official installation instructions for an existing Next.js project. This completes subphase 02.2's UI foundation requirement. The TypeScript-Strict and Biome quality baselines from TASK-00004 remain verified afterward.

## Implementation notes

- Use the official CLI: `npx shadcn@latest init` (shadcn CLI v4.24.1) — never manual configuration files or component code authored by hand.
- Official documentation consulted: ui.shadcn.com/docs/installation/next (existing-project flow) and /docs/cli (init options). Context7 MCP was checked but unavailable in this environment.
- Tailwind CSS v4 support is covered natively by the current CLI version; verify during implementation.

## Scope boundary

The shadcn `init` step installs project configuration, CSS theme variables, the `cn` utility and base dependencies (Tailwind-related tooling, Radix/CVA-based primitives runtime). Adding individual components (`add button`, etc.) is intentionally out of scope here — that happens task by task in 02.3+ when a first UI feature needs them.

## Expected changes

- Estimated: `components.json` (project shadcn configuration), `src/lib/utils.ts` (official generated `cn` util, likely inside `src/lib/` or `src/utils/` depending on CLI defaults), modified `src/app/globals.css`, modified `package.json`, and `package-lock.json`.
- No component code in this task.

## Validation

- Run shadcn CLI init to completion without interactive prompts (official flags).
- After init: verify no interactive prompt stalls the flow; confirm generated files land in the correct locations.
- Re-run existing validation gates unchanged from TASK-00004: `npm run format` and `npm run lint` (Biome) exit 0, `npx tsc --noEmit` exits 0 with strict settings intact, `npm run build` exits 0.
- If any init flag conflicts with project conventions (tsconfig aliases, CSS variable setup), adapt using documented CLI options and document the adaptation here.

## Out of scope

- Adding individual shadcn components (02.3+).
- Application dark/light theme switching UI (future task when a themed surface exists).
- Any feature screens or layouts.

## Result

- Implementation result: shadcn CLI v4.24.1 initialized the existing Next.js project with official defaults (`npx shadcn@latest init --defaults -y`), style `base-nova`, base colors neutral, Tailwind CSS v4 detected and validated. Generated: `components.json`, `src/lib/utils.ts` (cn util re-exporting the `cn` package), one starter component `src/components/ui/button.tsx`, theme CSS variables in `src/app/globals.css`, new dependencies managed by the CLI (`@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `tw-animate-css`).

| Field | Value |
|---|---|
| Implementation branch | task/00005-shadcn-ui-setup |
| Commit | 345dd4bc23cb3f79b4f9b01fe23efb80906ddb35 (feat(ui): Initialize Shadcn UI via official CLI; merged to main as squash 49915f3) |
| PR | #6 — chore(tasks): TASK-00005 — Shadcn UI setup via official CLI (merged) |
| Validations run | tsc --noEmit exit 0; biome format --write exit 0 (3 generated files formatted — official CLI output, same deviation as TASK-00004); biome check exit 0; npm run build exit 0 |
| Deviations from plan | None. The CLI created a starter Button component during init (official behavior, not manually authored); Biome formatting was applied to CLI-generated files. |

- Approval note: Verified merged via PR #6 at `49915f307119e971dc75b4230b69dd573eb66c3b`; recorded as APPROVED per governance lifecycle rule.