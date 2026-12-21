# ROADMAP — Project Planning Template

## Roadmap Governance

- Top-level phases represent strategic capability areas.
- Subphases are numbered `<phase>.<sequence>` (for example, `02.1`).
- Subphases group related deliverables; they are not implementation tasks and do not authorize a large PR.
- Each subphase must be decomposed into atomic task records under `.github/tasks/`.
- Task IDs are global, sequential, five-digit numbers and never encode phase.
- Do not pre-create every task. Plan incrementally from the actual repository state.
- Every task proposal must include expected files, implementation method, official CLI/example reuse, validation and estimated review size.
- Write this persistent document in English.

## Phase NN — Phase Name

**Objective:** One strategic outcome.

**Dependencies:** Explicit prerequisite phases/subphases and rationale.

### Subphase NN.1 — Narrow capability

**Objective:** One coherent capability.

**Deliverables:**
- Concrete deliverable.

**Dependencies:** Explicit prerequisite.

**Exit criteria:**
- Verifiable result.

**Likely task slices:** Describe categories of atomic tasks, not preassigned task IDs.

### Subphase NN.2 — Next narrow capability

Repeat the same structure.

## Cross-Phase Dependencies

Document only real technical prerequisites. Distinguish hard dependencies from sequencing preferences.

## Change History

Record approved changes to scope, ordering or dependencies. Do not rewrite completed task history.
