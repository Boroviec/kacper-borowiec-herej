# Workflow

1. Orchestrator assigns task ID, intent, scope, budget and owners. Product analyst defines measurable acceptance criteria and non-goals.
2. Architect inspects only relevant code, proposes smallest viable approach, identifies approval gates. Stop for owner approval on major decisions.
3. Design agent specifies interactions and states for user-facing changes; record N/A for non-UI work.
4. Implementation agent creates isolated branch/worktree, implements and tests, commits changes. Parallel implementation only for disjoint ownership; serialize shared files.
5. Review agent independently inspects diff and acceptance criteria for correctness, security, maintainability and unnecessary complexity. Return actionable findings; implementation fixes them.
6. QA agent independently runs documented verification and acceptance checks in an isolated environment. Record exact commands, exit statuses and failures. Browser verification when useful, not mandatory for every task.
7. Integration agent checks target branch freshness, review, QA, required CI and approval gates; merges through permitted workflow only when all pass. Update significant documentation and verify integrated state. Do not delete dirty worktrees.

## Compact handoff
Task ID | role | status (ready/blocked/pass/fail/N/A) | acceptance criteria | relevant paths | change/commit | evidence | risks | next action.

## Cost controls
Use one orchestrator; avoid agent-to-agent chatter. Pass only task, relevant paths, decisions and evidence. Use cheaper models for routine tasks when supported, stronger models for difficult architecture/review. Stop after two failed attempts at the same issue; ask for direction. Never truncate context in a way that drops safety or acceptance criteria. Token ceilings and model routing require runtime configuration; this file is guidance only.

## Verification
Project README must define a reproducible verification command once a stack is selected. Missing verification is a blocker for automatic feature merges. A documentation-only change can use a documented documentation check. Do not invent commands or CI results.
