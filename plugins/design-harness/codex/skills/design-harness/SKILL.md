---
name: design-harness
description: Review and refine product interfaces in Codex. Coordinate analysis, parallel design, critique and verification, using isolated browser alternatives or the requested design deliverable.
---

# Design Harness

You are the coordinating host. Use the installed harness library's `dist/index.js` through a short JavaScript module or available Node tool. Native Codex subagents perform bounded role tasks; the library persists their work and enforces stage barriers. Do not start an SDK agent or a terminal conversation. This skill never intercepts unrelated work. Locate the user's existing harness checkout before asking for a path; do not install dependencies or invent an installation.

Read the target's AGENTS.md and available source, design system and reference material. Identify the requested deliverable and the actual product stack from evidence. For a managed browser run, import `Harness` from the checkout's absolute `dist/index.js` using a file URL on Windows. Create `new Harness(targetAbsolutePath)` and `await harness.init()`. Keep generated run inputs and helpers in the target's `.design-harness/v2/` after initialization. Keep the target path explicit in every helper.

## Choose the deliverable

- **Browser alternatives:** use the managed workflow below. For a non-React project or a design brief that needs a browser preview, prefer `format: 'vanilla'`. Return self-contained browser JavaScript in `source` that mounts into `#root` and keep styles in `css`. Existing React previews can omit `format` or use `'react'`. The preview format does not determine the eventual product implementation.
- **Figma input or output:** use the Figma skills that match the request. If a frame is supplied as input, inspect the actual frame and carry its design context into the brief. If the user wants an editable Figma result, identify the requested destination or new file and use the Figma creation or editing workflow. For visual review, compare actual frame captures and report the screens and states reviewed. If functional verification is requested, use an executable preview and meaningful interaction checks. Visual-only Figma output is handled by the host through the Figma workflow, outside the library's browser evaluation state machine.

## Role-coordinated browser design work

For design exploration and refinement, import `Orchestrator` alongside `Harness` and create `new Orchestrator(harness)`. Read [the native subagent procedure](references/orchestration.md) before dispatching work. The sequence is fixed:

```text
analyst → designers in parallel → render all → critic → verifier
```

Start with `orchestrator.start({kind:'explore',scope,brief,variants:2})` (two or three alternatives). For every dispatchable packet, call `prepareDispatch(runId,taskId)` **before** a native launch. Use the returned ticket's exact `taskName` as native `spawn_agent.task_name`, include its `dispatchId` in the bounded task, and acknowledge the native ID with `claim(runId,taskId,nativeAgentId,ticket.dispatchId)`. Prepare all ready designers and launch them before waiting for any designer. Only the parent calls orchestration or harness mutations; children write only their assigned `outputPath` and do not create other agents.

In a new exploration, the analyst proposes project-specific directions from the source, accepted decisions and user brief. The harness assigns one validated `designDirection` to each designer alongside the shared preservation requirements. Use the prepared packet's assigned direction when dispatching. Refinement keeps the selected parent and follows the refinement brief.

Wait for actual completion of the current native task and persist it with `orchestrator.observe(runId,taskId,{dispatchId,token,observation:{state:'completed',agentId}})` before importing an exact `{token,output}` envelope with `orchestrator.submit`. A managed execution cannot advance merely because its response file appeared while the child was still running; native completion alone also does not establish a valid role result. After all designs complete, the parent calls `render(runId)`. Critique is dispatched only after every alternative has actual desktop/mobile captures. After critique completes, the parent runs meaningful trusted interaction checks for every alternative with `harness.evaluate(runId,directionId,check)`, then refreshes `pending(runId)` before dispatching verification. A verifier pass requires the newest report's `interactionChecked:true` and no runtime errors or overflow; without a meaningful check, report failure and `needs_revision`.

Reconcile an ambiguous launch using its saved ticket and native inventory; never start a replacement because an acknowledgement or prior execution scope is unavailable. Persist cancellation with `requestCancel` before interrupting a child, then record observed termination through `observe`. `expire` requests deadline cancellation; it is not proof that work stopped. Retry requires a retryable classified failure, confirmed termination or authoritative absence, elapsed backoff and remaining attempts. User cancellation is not retryable. The detailed procedure defines these boundaries and the optional injected `HostBridge`; the library does not acquire native tools merely by being imported.

## Direct source review

For a source-only review, call `harness.start({kind:'review',scope:'/'|observedSourcePath,brief})`. Read the returned request, actual source context, existing decisions and `outputSchema`. Saved requests are available via `harness.request(runId)` after reopening with `read()`.

Write a real response and call `harness.submit(runId,{token:exactRequestToken,output})`. Its review output is:

```js
{kind:'review', findings:[{title,detail,file:observedSourceFile,line:observedLine}]}
```

Model contributions are untrusted. Correct invalid or stale responses against the outstanding request; never bypass validation or fabricate completion. Do not manually call `harness.submit` to skip a role workflow's barriers.

## Render, choose and improve

For design critique and cleanup, follow the [AI slop policy](references/ai-slop.md) and [the review and refinement procedure](references/orchestration.md#design-review-and-refinement). The critic and refinement designer receive the policy text in their prepared packets. If the request asks for fixes, complete refinement and recheck the resulting previews.

When the brief requests multiple screen states, also use [the UI States skill](../ui-states/SKILL.md). If only Design Harness was installed, read the copy at `integrations/codex/skills/ui-states/SKILL.md` in the harness checkout. Put the same scenarios and state transitions in each designer's brief. Use individual state captures and test transitions during verification.

The orchestrator renders all alternatives through the shared browser evaluator at 1440×1000 desktop and 390×844 mobile, then shuts down its temporary server. Read actual screenshots at `.design-harness/v2/<evaluation.screenshots.desktop|mobile>` with an image tool and inspect reported errors and overflow. Do not claim image inspection from filenames or report metadata. A screenshot change is not proof of higher design quality.

Show alternatives, critique and verification with their real captures, explain concrete tradeoffs, and let the human choose. Call `harness.select(runId,directionId)` for that choice once the workflow permits selection. Refine through `orchestrator.start({kind:'refine',parentId,scope,brief})` using the same scope and targeted critique. Refinement uses one designer and inherits the selected parent's budget (default two, maximum three); it still passes through render, critique and verification. Read previous captures for before/after comparison. Distinguish subjective hypotheses from measured runtime observations.

## Decisions and source changes

Call `decide({title,rationale,impact:'low'|'high',evidence:[observedFileOrFileWithLineOrExistingArtifact]})` to retain useful rationale. Inferred rationale stays `unconfirmed`; high impact starts `pending`. Do not call `approveDecision(id)` without explicit human approval of that decision. Accepted history is included in later requests. Decision acceptance never authorizes product source edits.

The library never applies source. To carry a chosen alternative into the product, first present concrete proposed changes and obtain explicit human approval. Implement it with the target's framework, components, conventions and tests using Codex native editing tools under target AGENTS.md. Do not interpret an alternative selection as source-write approval. Preserve user edits. No automatic commit, reset, stash, deployment or push.

## Recovery and honesty

State lives in `.design-harness/v2/state.json`; legacy state is preserved with defaulted lifecycle fields. Resume existing runs with `orchestrator.recover(runId)` and inspect `dispatches(runId)` before issuing native actions. `pending` also recovers matching checksummed receipts and versioned workflow checkpoints. Stale attempts and tokens cannot be adopted. Recovery may release only a demonstrably dead local writer lock; live, remote or unknown owners remain untouched. Do not edit checkpoints, receipts or locks to force progress.

One native coordinating parent owns a run across processes. The host bridge bounds adapter calls and rejects overlapping same-run operations in one process, but does not promise global exactly-once execution. An unresolved native execution remains blocked until the host can establish its state.

Bounded inspection can miss routes and relationships. Browser signals are not full accessibility audits, user research, or objective aesthetic scores. State unsupported behavior or failed checks; never invent inference or evidence.
