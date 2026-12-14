---
name: ui-states
description: Design, implement and verify multiple UI states for an existing screen or component, such as loading, empty, no search results, error and retry, saving, success, or permission denied. Use for 화면 상태, 로딩·빈 화면·오류, or requests to produce a set of state previews.
---

# UI States

Start from the requested screen, the user's main action, the existing data and the real transitions. Choose the states that the product can reach or the user explicitly requests. Reuse the screen's components and design tokens.

1. **Map the states.** For each scenario, record its trigger, what remains visible, the primary action and the transition it leads to. Cover the normal state and the requested exceptions. Identify an unimplemented server response or permission rule as a proposed scenario.
2. **Build the states.** Keep one view with shared structure and existing components. Bind each scenario to its real request, filter, permission or action state. For design-only work, render the same view with isolated fixtures and return the state previews. Keep mock data and scenario controls in the preview or test environment.
3. **Check behavior.** Reproduce each state deterministically at the relevant widths. Use controlled responses for loading and errors, actual filters for no results, and the intended user action for saving, retry and success. Verify text and meaningful DOM state, available actions, focus and the next transition. Take a separate capture in each state after asserting that it is visible. Report which state or transition each capture proves.

Use these distinctions when they affect the product:

| Scenario                         | What the user should be able to do                                                                                    |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Initial loading / refreshing     | See the section taking shape. Keep usable existing data visible during a refresh.                                     |
| First-use empty / filtered empty | Add the first item in an empty collection. Clear or change the filter when items exist.                               |
| Error / offline                  | Understand what failed and whether anything was saved. Preserve drafts and provide the recovery the product supports. |
| Saving / saved                   | See progress and avoid duplicate submissions. Confirm success when the operation completes.                           |
| Disabled / permission denied     | Understand the prerequisite or available next step. Use a state that matches the actual capability.                   |

Keep status and error messages readable by assistive technology where changes need announcing. Keep actionable labels and user-entered values through transitions. A toast alone is insufficient if the screen still needs to communicate a durable status.

## With Design Harness

If the task uses Design Harness, give every design direction the same state scenarios and preservation requirements. States describe behavior within a direction. Put fixture sources and evidence in the target's `.design-harness/v2/`. Existing direction captures cover desktop and mobile; use a separate `capturePreview` call and output directory per state when you need state-by-state screenshots. Its trusted callback must drive and assert the state before capture. Use the registered interaction report to verify required transitions. Record failed, simulated or untested states explicitly. Follow the harness's source-application approval when carrying the design into the product.
