# Claude Code host procedure

The main Claude Code conversation owns the workflow. Use a Node helper that imports `Harness` and `Orchestrator` from the already built checkout. Run all library mutations in the parent. Prefer direct native tool calls in the conversation over launching a separate CLI session.

## Dispatch and collect

1. Start exploration with `orchestrator.start({kind:'explore',scope,brief,variants:2})`. Use a real observed target path or `/` for scope. Use `pending(runId)` to discover tasks. For targeted refinement use `start({kind:'refine',parentId,scope,brief})` after the user's selection.
2. Call `prepareDispatch(runId,taskId)` before each Agent launch. Include `ticket.taskName` in the tool description and `ticket.dispatchId` in its prompt to identify the call later. Pass the frozen `ticket.packet` and target root in the prompt. Resolve `packet.permissions.writePaths[0]` against the target root for the response file. Use the installed custom `design-harness-role` subagent by setting `subagent_type` to its name. Keep the whole project snapshot, other task packets, and parent state out of the prompt.
3. When Claude Code reports an actual native agent ID and ongoing execution, record it with `claim(runId,taskId,agentId,ticket.dispatchId)`. For a foreground completion or background notification that first supplies the ID at completion, record it directly with `observe`, as shown below. Use only the tool's real identity and lifecycle evidence. Names and text summaries are insufficient.
4. After a successful native completion, collect the one response file using `orchestrator.collect(runId,taskId)`. It validates the path, token and role payload. Treat partial output, interrupted work and error notifications according to their actual status. If the response is invalid after native completion, record the failure and retry only if the policy allows it. For two or three designers, prepare and launch all using background Agent calls before waiting for any completion.

```js
await orchestrator.observe(runId, taskId, {
  dispatchId: ticket.dispatchId,
  token: ticket.token,
  observation: { state: "completed", agentId: reportedNativeAgentId },
});
await orchestrator.collect(runId, taskId);
```

Each child uses the native Read and Write tools. The packet specifies file-level permissions as task instructions. Claude Code controls tool access and approvals, while the library validates submitted results and their evidence. Follow existing Claude Code permissions.

## Render, critique and verify

- Once every designer response has been accepted, call `render(runId)`. Inspect the actual desktop and mobile screenshots and their reports. The critic opens both screenshots for every direction and cites their exact registered paths. The critic and any refinement designer receive the same AI slop policy as Codex in their packets.
- After the critic is accepted, use `harness.evaluate(runId,directionId,check)` for each direction. Write the trusted Playwright interaction callback in the parent. Verify behavior required by the brief on both viewports. Reopen the resulting reports before dispatching the verifier. A verifier pass requires current registered evidence, interactions checked, and no runtime errors or overflow. Unverified behavior must be reported.
- Present both directions, the evidence and the concrete tradeoffs. Record the user's choice with `harness.select(runId,directionId)`. Refine the selected alternative in an isolated run and repeat verification. Checkpoints, receipts, and `orchestrator.events(runId)` preserve the same audit trail as a Codex-hosted run.

## Resume and cancel

Reopen with `recover(runId)` and inspect `dispatches(runId)` before taking action. Use the same Claude Code session's Agent results and task inventory to establish the native state, and correlate only by the saved dispatch key or native agent ID. When the runtime cannot resolve a launch or observe termination, leave it unresolved. A missing file, absent task in a different session, or elapsed timer is insufficient to start a replacement.

Persist user cancellation with `requestCancel` before stopping the native task. Use `expire` to request timeout cancellation, then attempt the native stop and record the confirmed outcome using `observe`. Call `retry` only for eligible failures after confirmed termination or authoritative absence. Preserve successful siblings.

See [Claude Code subagents](https://code.claude.com/docs/en/sub-agents) for available native tools and background task behavior.
