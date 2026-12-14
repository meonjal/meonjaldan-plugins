---
name: design-harness
description: Compare and refine product interface alternatives in Claude Code using native analysis, design, critique and verification subagents and real browser evidence.
disable-model-invocation: true
---

# Design Harness for Claude Code

Run in the main Claude Code conversation. Read the target's `CLAUDE.md`, `AGENTS.md`, and relevant product context. Locate the built Design Harness checkout and load its `dist/index.js` from its absolute path via `pathToFileURL`. Run `new Harness(targetAbsolutePath).init()` with the target project as root. Keep run records, prototypes, and host helpers under the target's `.design-harness/v2/`. Use the repository's shared library and Claude Code's native Agent tool.

For interactive browser alternatives, follow the [Claude Code orchestration procedure](references/orchestration.md). Match the design to the product's needs and conventions. Use a self-contained browser preview with `format: 'vanilla'` and a separate `css` string for a framework-free alternative. Use `format: 'react'` for an isolated React component. The format of a preview is independent of the product's stack.

For a source-only review, use `harness.start({kind:'review',scope,brief})` and submit the documented review envelope with findings grounded in actual source files and lines. For Figma, use the available Figma tools only if installed and authorized. Review actual frame evidence and keep the visual result separate from functional browser verification.

When the brief calls for multiple states, use the checkout's `integrations/codex/skills/ui-states/SKILL.md` as the shared state-design guide. Pass every alternative the same scenarios and verify their transitions in the browser.

Present concrete product edits and get explicit approval before applying them. Keep inferred rationale unconfirmed. A direction choice, completed workflow, or approved design decision does not grant permission to edit product source.
