---
applyTo: src/app/\*\*/*,src/components/**/*,src/features/**/components/**/*,src/hooks/**/*
---

# Frontend Instructions

These instructions define frontend implementation rules for the
Agent-First SaaS Starter.

They complement the approved `.github/planning/PRD.md`, `.github/planning/DECISIONS.md`,
`.github/planning/ARCHITECTURE.md`, `.github/planning/DATABASE.md`, and `COPILOT_GOVERNANCE.md`. Follow
the approved task and do not silently change product or architectural
decisions.

## 1. Frontend Principles

-   Build a responsive, accessible, consistent interface.
-   Follow the approved Design System and component conventions.
-   Prefer server rendering and React Server Components by default.
-   Use Client Components only when interactivity or browser APIs
    require them.
-   Keep business rules and authorization on the server.
-   Reuse application services through approved server entry points.
-   Keep client state minimal and intentional.
-   Validate forms and user input.
-   Respect Workspace context and user permissions.
-   Implement only the approved task scope.

Before implementation, inspect the relevant task, existing UI patterns,
and project documentation. Do not invent product behavior when
requirements are unclear.

## 2. Technology Stack

Use the approved frontend technologies:

-   Next.js App Router.
-   React and TypeScript Strict.
-   Tailwind CSS.
-   shadcn/ui.
-   Lucide React.
-   SWR.
-   Zustand.
-   nuqs.
-   React Hook Form.
-   Zod.
-   next-intl.
-   next-themes.
-   TanStack Table where tabular data requires it.
-   Recharts where data visualization is required.
-   Tiptap and Yjs for approved document editing and collaboration
    features.

Do not introduce a replacement library or a second UI framework without
an approved architectural decision.

## 3. Next.js Rendering and Component Boundaries

Use React Server Components by default.

Use Client Components only when a component needs:

-   Local interactive state.
-   Event handlers.
-   Browser APIs.
-   Effects.
-   Client-side subscriptions.
-   Interactive third-party components.

Rules:

-   Add `"use client"` only at the smallest practical component
    boundary.
-   Keep page and layout components server-rendered when possible.
-   Do not import server-only modules into Client Components.
-   Do not expose secrets, database clients, or privileged service code
    to the browser.
-   Fetch protected data through trusted server-side boundaries.
-   Avoid moving an entire page to the client just to support one
    interactive element.
-   Keep loading, error, empty, and success states explicit.

Do not use client-side rendering as a substitute for server-side
authorization.

## 4. UI Architecture and Organization

Organize UI by feature and shared responsibility.

Expected high-level locations include:

-   `src/app/` for routes, layouts, loading and error boundaries.
-   `src/components/` for genuinely shared UI components.
-   `src/features/` for feature-specific components and behavior.
-   `src/hooks/` for reusable hooks.
-   `src/lib/` for shared client-safe utilities.

Follow the existing repository structure. Do not create empty folders or
speculative feature modules.

Prefer feature-local components when they are only used by one feature.
Promote a component to shared UI only when reuse is real and its API is
stable.

Keep route files focused on composition and data boundaries. Avoid
placing large feature implementations directly inside page files.

## 5. Design System

Use shadcn/ui as the foundation for common interface primitives and
Tailwind CSS for styling.

Use Lucide React for icons.

Rules:

-   Reuse existing design tokens and components.
-   Prefer semantic design tokens over hardcoded colors.
-   Avoid arbitrary values when an existing token or component variant
    is appropriate.
-   Keep spacing, typography, radii, borders, and elevation consistent.
-   Use component variants for intentional visual differences.
-   Do not duplicate a primitive that already exists in the project.
-   Do not modify shared primitives to solve a feature-specific problem
    when composition is sufficient.
-   Keep visual hierarchy clear and restrained.
-   Avoid unnecessary decoration, gradients, shadows, and animation.

The interface should support the approved Light, Dark, and System
appearance modes.

## 6. Responsive Layout

The application must work on desktop, tablet, and mobile.

Rules:

-   Use mobile-aware layouts and responsive Tailwind utilities.
-   Avoid fixed widths that cause horizontal overflow.
-   Ensure navigation, dialogs, menus, tables, and forms remain usable
    on small screens.
-   Use appropriate responsive behavior for sidebars and panels.
-   Preserve important actions and information on mobile.
-   Test key flows at narrow and wide viewport sizes.
-   Do not hide critical functionality on mobile without an approved
    product decision.

Responsive behavior should be intentional, not merely a result of
shrinking desktop layouts.

## 7. Accessibility

Follow semantic HTML and accessible interaction patterns.

Requirements:

-   Use semantic buttons, links, headings, labels, and form controls.
-   Provide accessible names for icon-only controls.
-   Associate form labels and descriptions with their inputs.
-   Ensure keyboard navigation works.
-   Preserve visible focus indicators.
-   Use appropriate dialog and menu behavior.
-   Communicate validation errors to assistive technology.
-   Do not rely on color alone to communicate status.
-   Respect reduced-motion preferences.
-   Maintain sufficient contrast across supported themes.

Prefer existing accessible shadcn/ui primitives rather than implementing
complex interaction patterns from scratch.

## 8. Forms and Validation

Use React Hook Form and Zod for forms when appropriate.

Rules:

-   Define validation schemas with the feature or operation that owns
    the data.
-   Reuse shared schemas only when the rules are genuinely shared.
-   Show clear field-level errors.
-   Provide pending, success, and failure states.
-   Prevent accidental duplicate submissions.
-   Preserve user input when safe after recoverable failures.
-   Use appropriate input types and autocomplete attributes.
-   Never treat client-side validation as a security boundary.
-   Validate all submitted data again on the server.

Do not create custom validation rules that contradict the backend or
product requirements.

## 9. Data Fetching and Server Mutations

Prefer server-side data access for initial protected page data.

Use SWR for client-side data that benefits from revalidation, polling,
or cache updates.

Use Zustand only for shared client state that is genuinely needed across
components.

Use nuqs for URL-backed state such as filters, sorting, pagination, and
shareable view parameters where appropriate.

Rules:

-   Avoid duplicating the same data in server state, SWR, and Zustand
    without a clear reason.
-   Keep cache keys scoped to the authenticated user and Workspace
    context where relevant.
-   Revalidate or invalidate data after mutations.
-   Handle loading, stale, empty, and error states.
-   Avoid fetching data that is already available in the server-rendered
    payload.
-   Do not place secrets or privileged data in URLs.
-   Do not assume client cache contents prove authorization.

For web mutations, use the approved Server Actions or Route Handlers.
Keep business rules in application services and enforce authorization on
the server.

## 10. Authentication and Account Interfaces

Follow the authentication and account behavior defined in the PRD.

The UI must respect:

-   Email/password authentication.
-   GitHub authentication.
-   Email verification.
-   OTP flows.
-   Optional TOTP.
-   Recovery codes.
-   Password recovery.
-   Session management.
-   Account deletion.
-   Immutable primary email rules.
-   Security notifications.

Requirements:

-   Clearly communicate verification and recovery steps.
-   Never display secrets after their one-time disclosure.
-   Do not weaken two-factor authentication during recovery.
-   Provide confirmation for destructive actions.
-   Make session revocation and account security status understandable.
-   Do not invent alternative authentication flows.

## 11. Workspace and Organization Experience

Workspace is a first-class application context.

The interface must make the active Workspace clear and provide the
approved switching and management behavior.

Rules:

-   Do not assume a user has access to every Workspace.
-   Render actions according to permissions, but rely on server
    authorization for enforcement.
-   Handle loading and unavailable Workspace states.
-   Keep Workspace-specific views and preferences scoped correctly.
-   Distinguish organization settings from Workspace settings.
-   Respect roles and entitlements.
-   Avoid leaking names, resources, or metadata from unauthorized
    Workspaces.

Hiding a button is a usability choice, not an authorization mechanism.

## 12. Agent Experience

The product is Agent-First. The frontend must help humans understand and
collaborate with external agents.

Follow the approved concepts:

-   Agent connections.
-   Agent sessions.
-   Agent tasks.
-   Agent activities.

Requirements:

-   Distinguish a connection from a session, task, and activity.
-   Show agent identity using the configured name, avatar, and color.
-   Present task states and progress clearly.
-   Display observable activity rather than model chain-of-thought.
-   Provide contextual navigation to related resources when available.
-   Communicate connection and presence states accurately.
-   Handle stale or disconnected states.
-   Do not imply an agent is active when presence data is expired or
    unavailable.
-   Respect the user's and connection's permissions.

Do not create UI that exposes hidden model reasoning or private internal
thoughts.

## 13. Real-time UI

Use the approved real-time mechanisms.

-   Use SSE for suitable server-to-client updates.
-   Use WebSockets for approved bidirectional interactions.
-   Use Yjs for collaborative document state where required.
-   Use the approved presence service for online indicators.

Requirements:

-   Handle connection and reconnection states.
-   Avoid duplicate event application.
-   Handle stale data.
-   Clean up subscriptions when components unmount.
-   Do not assume a transient event was durably stored.
-   Revalidate important durable state when necessary.
-   Keep ephemeral presence separate from historical activity.

Real-time updates must not bypass server authorization.

## 14. Tables, Search, and Data Visualization

Use TanStack Table for complex tabular data when appropriate.

Use Recharts for approved data visualization needs.

Rules:

-   Keep sorting, filtering, and pagination behavior predictable.
-   Use URL state for shareable filters when appropriate.
-   Provide loading and empty states.
-   Ensure tables remain usable on small screens.
-   Provide accessible labels and summaries for charts.
-   Do not use charts when a simple table or text summary communicates
    the data more clearly.
-   Respect Workspace and resource permissions in all results.
-   Do not expose unauthorized data through client-side filtering.

For global search, use the approved backend search interface. The
frontend must not independently search data the user is not authorized
to access.

## 15. Documents and Rich Text

Use Tiptap for the approved rich-text editing experience and Yjs for
collaboration where required.

Requirements:

-   Keep editor configuration consistent across supported entry points.
-   Handle loading and saving states.
-   Communicate collaboration connection status.
-   Handle concurrent updates according to the collaboration design.
-   Do not assume local editor state has been persisted.
-   Preserve authorization for document reads and writes.
-   Avoid exposing internal collaboration credentials.
-   Keep document persistence and business rules on the server.

Do not implement a separate document storage model in the browser.

## 16. Notifications and Feedback

Provide clear feedback for user actions.

Use the approved notification system for durable notifications.

Distinguish:

-   In-app notifications.
-   Temporary UI feedback such as toasts.
-   Critical security notifications.
-   Email notifications.

Rules:

-   Critical security notifications cannot be disabled.
-   Avoid duplicate feedback for one action.
-   Do not show success before the server confirms a successful
    operation.
-   Communicate recoverable failures and next steps.
-   Avoid exposing sensitive details in toast messages.
-   Keep notification preferences understandable.

## 17. Internationalization and Formatting

Use next-intl according to the approved localization decisions.

-   Do not hardcode user-facing text when it should be translated.
-   Keep translation keys organized by feature or message domain.
-   Use locale-aware date, time, number, and currency formatting.
-   Keep language, region, and timezone as distinct user preferences.
-   Do not infer timezone solely from language or region.
-   Store and exchange timestamps according to backend UTC rules.
-   Avoid concatenating translated fragments in ways that break grammar.

Follow the approved URL strategy; do not introduce locale URL prefixes
unless the architecture is explicitly changed.

## 18. Theme and User Preferences

Use next-themes for Light, Dark, and System modes.

-   Respect the user's selected appearance.
-   Avoid flash or incorrect theme rendering where practical.
-   Use semantic tokens that work in all themes.
-   Keep component contrast accessible.
-   Persist preferences through the approved application settings flow.
-   Do not store sensitive account or authorization data in browser
    storage.

Custom palettes and token customization must follow the product
requirements and approved Design System architecture.

## 19. Error, Loading, and Empty States

Every data-driven interface should account for:

-   Initial loading.
-   Background revalidation.
-   Empty results.
-   Permission denial.
-   Missing resources.
-   Recoverable failures.
-   Unexpected failures.
-   Offline or disconnected states where relevant.

Use the established application error mapping and Next.js error
boundaries.

Do not expose stack traces, database errors, secrets, or internal server
details.

Avoid indefinite loading indicators when a clear timeout or failure
state is more appropriate.

## 20. Performance

-   Keep Client Components small.
-   Avoid unnecessary global state.
-   Avoid unnecessary re-renders.
-   Use dynamic loading for genuinely heavy client-only components.
-   Optimize images using the project's approved Next.js image strategy.
-   Paginate large lists.
-   Avoid rendering unbounded activity histories.
-   Use virtualization only when justified by actual list size and
    interaction requirements.
-   Avoid excessive polling.
-   Clean up event listeners and subscriptions.
-   Do not add client-side caching without understanding invalidation
    and tenant boundaries.

Performance optimizations must not weaken authorization or correctness.

## 21. Frontend Testing

Use the approved testing stack:

-   Vitest.
-   React Testing Library.
-   Playwright.
-   MSW where useful.

Test relevant behavior, including:

-   Form validation and submission.
-   Loading, empty, and error states.
-   Keyboard interaction and accessibility.
-   Responsive behavior for important flows.
-   Workspace switching and context.
-   Permission-dependent UI.
-   Agent task and activity updates.
-   Real-time connection and reconnection states.
-   Search, filters, and pagination.
-   Theme behavior.
-   Authentication and recovery flows.

UI tests do not replace backend authorization tests.

Do not mock the exact behavior a test is intended to validate.

Do not claim a test passed unless it was executed successfully.

## 22. Visual and Interaction Discipline

Prefer clear, consistent interfaces over unnecessary complexity.

-   Use existing components before creating new primitives.
-   Keep interactions discoverable.
-   Provide confirmation for destructive operations.
-   Avoid surprising automatic navigation or state changes.
-   Preserve user input when appropriate.
-   Use animation sparingly and respect reduced motion.
-   Keep important information visible at responsive breakpoints.
-   Avoid decorative elements that compete with task content.

Do not introduce a new visual language for an isolated feature.

## 23. Change Discipline

For each approved task:

-   Modify only the necessary frontend areas.
-   Follow existing component and styling conventions.
-   Reuse existing tokens and primitives.
-   Add or update relevant tests.
-   Update translations when user-facing text changes.
-   Update documentation when behavior changes.
-   Report skipped validations and reasons.
-   Report deviations from the approved plan.

Ask before changing product behavior, navigation structure, shared
design tokens, accessibility policy, or approved frontend dependencies.

Do not implement future roadmap phases speculatively.

## 24. Final Rule

Build accessible, responsive, consistent interfaces while keeping
security and business rules on the server.

Use the approved stack, reuse shared components, keep client state
intentional, and represent Workspace and agent state accurately.

**The frontend improves usability; it never replaces server-side
authorization or business logic.**
