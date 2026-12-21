---
name: testing-conventions
description: Design and implement unit, integration, component, and end-to-end tests using the project's approved testing stack and acceptance criteria.
---

# Testing Conventions

## Source of truth
Follow the testing decisions in `.github/planning/DECISIONS.md`, the acceptance criteria in `.github/planning/PRD.md`, and the relevant task file.

## Approved tools
Use the project-selected tools: Vitest, React Testing Library, Playwright, and MSW where appropriate. Use the project's Biome and TypeScript checks. Do not add a competing test framework without approval.

## Test layers
- Unit tests: pure domain rules, utilities, validation, and isolated application logic.
- Integration tests: repositories, transactions, authorization, outbox, and service interactions.
- Component tests: user-visible behavior, accessible interactions, loading/error/empty states.
- End-to-end tests: critical user journeys and cross-layer behavior in a realistic environment.

Choose the lowest-cost test layer that proves the behavior, adding higher-level coverage for critical flows.

## Quality rules
- Test observable behavior, not implementation details.
- Cover success, validation failure, authorization denial, and relevant boundary conditions.
- Use deterministic fixtures and isolate test data.
- Mock external boundaries with MSW or explicit test doubles; do not mock the domain logic being tested.
- Avoid flaky timing assumptions. Prefer controlled clocks, deterministic IDs, and explicit synchronization.
- Never use production credentials or production data in tests.
- Keep tests tenant-aware and verify cross-tenant denial.
- Include MCP authorization tests for tools/resources that expose tenant data.
- Test webhook idempotency and outbox retry behavior where relevant.

## Completion reporting
Run the checks required by the task and report exact commands and observed outcomes. Distinguish passed, failed, skipped, and not-run checks. Never claim tests passed if they were not executed. A task is not complete merely because code compiles.
