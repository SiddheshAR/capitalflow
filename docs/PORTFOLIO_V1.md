# Capitalflow portfolio V1 delivery plan

Updated: 2026-12-13

This is the immediate release plan. The [full architecture roadmap](ROADMAP.md) remains the long-term backlog; completing all of it is not required for V1. The developer's goals are a demonstrable investment workflow and practical understanding of Next.js, NestJS, PostgreSQL/Prisma, authentication, Redis, Docker and private file storage.

## Time budget and learning approach

Plan around one hour on each weekday plus roughly six to eight hours over the weekend: about 11-13 hours per week. This is an assumption for planning, not a confirmed weekly capacity or delivery guarantee. Eight to ten weeks provide roughly 88-130 hours, including learning, debugging, integration, documentation and deployment. Start the release schedule from adopting this scope; past calendar weeks are not counted as delivered milestones.

Weekday sessions should contain one small outcome: understand a request, write a small method, fix one failing check, or update a screen. A useful split is ten minutes recovering context, forty minutes implementing/learning, and ten minutes recording what changed and the next action. Use weekends for connecting the pieces and demonstrating a complete flow. Avoid assigning a whole unfamiliar service as one learning exercise.

Use AI for scaffolding and repetitive code with an explanation of its purpose. Before accepting a slice as understood, trace one request, explain its permission check and failure behavior, and make a small change independently. Record implementation and understanding separately. The developer continues to apply application-code changes unless implementation is explicitly delegated.

## V1 demonstration

Sign in, see permitted projects, open a project, upload supporting documents, draft and submit a proposal, have a different authorized person approve or reject that exact revision, and inspect the decision history. Demonstrate a second user's denied project access and a submitter's denied self-approval.

The approval workflow is part of V1. Keep it to one selected eligible reviewer per submission and one approve/reject decision. A rejected proposal can be edited into a new revision and resubmitted. Multiple stages, quorum voting, delegation and a configurable workflow designer stay in the full roadmap.

## Implementation boundaries

- Keep the existing Next.js frontend plan, Nest BFF, Access and Deals setup. Finish the current protected-read slice rather than restarting infrastructure.
- Keycloak authenticates users; Redis holds BFF sessions; Access owns membership and capability decisions; Deals owns project state and proposal records.
- Proposed V1 simplification: implement proposal review as a Nest module inside Deals, with its own application/domain code and Deals-owned tables. This makes recording a decision and advancing project state one local database transaction. The separate Workflows service and its event coordination remain the later architecture target. Record an ADR when implementing this choice; the blueprint's distributed approval mechanism is deferred, not silently considered complete.
- For documents, implement one private project-level supporting-document slice. Use a Documents module/service with explicit ownership; prefer the smallest deployment needed for the selected slice. Confirm its placement before adding infrastructure. Project-level authorization is required; complex folder inheritance and OpenFGA are deferred.
- Keep exact submitted proposal content and attached document-version references immutable. An edit creates a new revision; an old decision cannot approve a newer revision.
- Use a simple append-only proposal/decision history in the owning database for this release. The separate durable Audit ingestion service, RabbitMQ machinery and cross-service audit delivery remain later work.

## Release tasks

These are release acceptance tasks, not duplicates of the full roadmap's completion count. Existing code must be checked before marking them done. The initial checkboxes remain open until the V1 acceptance checks are recorded.

### R1 Confirm the current authentication and project-read flow

- [ ] V1-01 Trace browser cookie -> BFF session -> server-held token -> Access verified identity.
- [ ] V1-02 Verify active enrollment and project capabilities for Sidh and Mayaa through BFF routes.
- [x] V1-03 Finish Deals token verification, scoped project list/detail and BFF project proxies. Code present, all three builds pass, and developer verified positive/scoped-negative/outage flows.
- [ ] V1-04 Verify different project access, missing session, token expiry and Access outage without project disclosure.
- [ ] V1-05 Record how to start dependencies/services and reproduce the fixture checks.

### R2 Deliver the Next.js project screens

- [ ] V1-06 Scaffold apps/web with Next.js/TypeScript and define its routing to the existing BFF, including cookie handling.
- [ ] V1-07 Build login, identity display, logout and session-expired behavior.
- [ ] V1-08 Build permitted project list and project detail with loading/empty/denied/unavailable states.
- [ ] V1-09 Show available actions from capabilities while retaining API enforcement.
- [ ] V1-10 Verify keyboard use, basic responsive layout and browser refresh/direct URLs.

### R3 Add private supporting documents

- [ ] V1-11 Choose the local S3-compatible storage and document metadata owner; document the minimal upload/download flow.
- [ ] V1-12 Store project/org ownership, upload state, storage key and immutable accepted document-version metadata.
- [ ] V1-13 Implement bounded authenticated upload with size/type validation and visible failure handling.
- [ ] V1-14 Implement authorized document list/download using canonical scope and current Access permissions.
- [ ] V1-15 Build upload progress, document list and download UI; ensure stored object bytes are private.
- [ ] V1-16 Test unauthorized project access and preserve the exact document versions referenced by submitted proposals.

### R4 Add the approval workflow

- [ ] V1-17 Record the V1 module placement, minimal proposal states and reviewer policy in an ADR.
- [ ] V1-18 Add proposal drafts and immutable submitted revisions linked to the correct project and exact document versions.
- [ ] V1-19 Define project-scoped proposal.submit and approval.decide capabilities with separate submitter/reviewer fixtures.
- [ ] V1-20 Implement submission to one eligible active reviewer and expose pending review state.
- [ ] V1-21 Enforce reviewer assignment, current capability/membership and the no-self-approval rule on the server.
- [ ] V1-22 Record approve/reject decisions and project/proposal transitions atomically, using uniqueness and expected-version checks.
- [ ] V1-23 Handle duplicate clicks/retries without duplicate or contradictory decisions.
- [ ] V1-24 Reject stale revision decisions and invalid transitions; retain previous revision/decision history.
- [ ] V1-25 Support revising a rejected proposal and submitting a new revision.
- [ ] V1-26 Build draft/submission, reviewer inbox, review detail, decision form and status/history UI.
- [ ] V1-27 Demonstrate approval, rejection/resubmission, denied self-approval, revoked reviewer and stale-decision failure.

### R5 Polish, verify and present

- [ ] V1-28 Add focused tests for scope isolation, document access and approval invariants, plus a small browser smoke suite.
- [ ] V1-29 Review the selected session expiry/logout and CSRF protection for state-changing BFF routes.
- [ ] V1-30 Add consistent validation, bounded responses, safe errors and logs without tokens/secrets.
- [ ] V1-31 Run builds/checks in CI and verify a clean setup from migrations and explicit seeds.
- [ ] V1-32 Package the selected deployables with Docker and configure the hosted URLs, secrets, HTTPS and persistence.
- [ ] V1-33 Deploy fictional demo data and run the same scoped project/document/approval checks there.
- [ ] V1-34 Write README, architecture diagram, setup instructions, known limitations and a short demo script/video.
- [ ] V1-35 Explain each request flow and its failure/authorization boundary without reading generated code aloud.

## Planning sequence

| Week | Primary outcome |
| --- | --- |
| 1 | Refresh current concepts and finish the protected project-read flow |
| 2 | Next.js login/session and project screens |
| 3 | Private document metadata/storage and upload API |
| 4 | Document UI/download checks and simple proposal draft/revision model |
| 5 | Submission and independent approve/reject API, history and invariant tests |
| 6 | Reviewer inbox, decision UI and rejection/resubmission flow |
| 7 | Full-flow integration, permissions/session checks and UI polish |
| 8 | Docker deployment, documentation and initial demonstration |
| 9-10 | Buffer for unfamiliar concepts, defects and deployment issues; no automatic feature expansion |

If capacity or estimates change, keep independent approval and its correctness checks. Reduce discretionary UI features, elaborate project editing, folder management and additional administrative screens first. Re-estimate after the first two weeks using actual time spent. Do not shorten permission tests to meet the calendar.

## Later backlog

Keep the full blueprint for RabbitMQ/outbox/inbox, a separate Workflows service, multi-reviewer voting, Audit ingestion, OpenFGA/folder inheritance/revocation projection gates, Engagement, Python reporting, complex directory administration and extensive operational exercises. These remain learning goals after V1; no deferred blueprint task is marked complete by a simpler V1 implementation.

## Verification evidence

On 2026-12-13, the developer supplied the successful JSON response for Sidh reading Project Alpha through the BFF -> Deals -> Access flow. They then confirmed Mayaa's Alpha detail succeeded and Beta detail was denied as expected. These are developer-run browser checks, not independently executed assistant tests. The assistant ran the Deals build successfully after the detail/client code was added.

The developer also confirmed the detail outage/recovery check: Access stopped -> 503 without project data; Access restarted -> permitted project response restored.

The assistant ran Access, Deals and BFF builds successfully after this slice. The first concurrent Access build exhausted process memory; rerunning Access on its own passed. This was not a TypeScript diagnostic.

The list route and BFF proxy now also exist. The developer supplied Sidh's list containing Alpha/Beta, confirmed Mayaa's list contained only Alpha, and supplied a 503 response when Access was stopped. The assistant subsequently ran Access, Deals and BFF builds sequentially; all passed. V1-03 is complete. V1-04 remains open for missing-session and token-expiry checks; wrong-organization and explicit list-limit results also remain unrecorded. No approval/document feature is implied complete by this progress.

## Session handoff

Read this plan first, then relevant sections of ROADMAP.md and the code. Select one related batch toward the next V1 demonstration. Record current branch, completed task IDs, actual checks, what was understood, unclear concepts and the next small action. An applied file, a passing build and an understood feature are three different checkpoints.
