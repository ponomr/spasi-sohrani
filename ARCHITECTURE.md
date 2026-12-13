# spasi-sohrani

```mermaid
flowchart LR
  Marketplace["marketplace.json · local listing"] --> Plugin["plugin.json · identity, size bounds and default"]
  Plugin --> Types["types/index.d.ts · SetName and shownSet"]
  Plugin --> Hooks["hooks.json · module discovery"]
  Hooks --> Register["register.tsx · commands, toggle, cache and layout"]
  Register --> Types
  Register --> Host["claude-code · session state, command, UI and file APIs"]
  Register --> PNG["assets/sohrani and vibe · terminal PNGs"]
  Register --> JPG["assets/sohrani and vibe · desktop JPEGs embedded in SVG"]
  Test["band.test.tsx · mounted band contracts"] --> Kit["claude-code/testing"]
  Kit --> Hooks
  Config["tsconfig.json"] --> SDK["Host-generated plugin types"]
```

## Findings

Every tracked path appeared in one non-merge commit through 384cedb. The ranking breaks this tie by observed validation issues, render frequency and risk of drift. Changes started with fixtures and shared values before rendering.

1. Three TypeScript diagnostics in the test fixture hid host contract drift. Supply current prompt and command inputs.
2. Every visible render resolved components twice. Resolve once inside each surface branch to retain type narrowing.
3. Desktop rendering joined two arrays by index. Keep the cached source with its icon and preserve order with Promise.all.
4. Both surfaces spelled the asset root independently. Compute the selected directory once.
5. Registration and dispatch enumerated the sets separately. Reuse the same entries.

Review against main found no skipped layers or single-use wrapper. The host supplies the rendering and filesystem boundaries. Command strings, settings, state types, assets and the register export are unchanged.

## Proof

| Measure | 384cedb | After |
|---|---:|---:|
| Passing plugin tests | 1 | 3 |
| TypeScript diagnostics | 3 | 0 |
| Largest tracked text file, register.tsx lines | 122 | 127 |
| Files over 500 lines | 0 | 0 |
| Local import cycles | 0 | 0 |

Claude Code 2.1.346 ran `claude plugin validate .` and `claude plugin test .` after each step. Tests mount both surfaces and stub file reads. They cover toggles, order, centering, size, terminal row limits and desktop cache reuse. A real terminal and desktop display were not exercised.

Directory submission advice about the missing license and listing icon remains outside this refactor.
