# @prosemark/spellcheck-frontend

## 0.0.9

### Patch Changes

- Updated dependencies [b3429bd]
- Updated dependencies [a7b105b]
- Updated dependencies [41850ec]
- Updated dependencies [401ea91]
- Updated dependencies [d22cee8]
  - @prosemark/core@0.0.12

## 0.0.8

### Patch Changes

- Updated dependencies [c2ba715]
  - @prosemark/core@0.0.11

## 0.0.7

### Patch Changes

- Updated dependencies [a50efea]
- Updated dependencies [6a9e9d9]
- Updated dependencies [6a9e9d9]
- Updated dependencies [e7704c3]
- Updated dependencies [efa9cf3]
  - @prosemark/core@0.0.10

## 0.0.6

### Patch Changes

- Updated dependencies [26b281c]
- Updated dependencies [6b5b440]
  - @prosemark/core@0.0.9

## 0.0.5

### Patch Changes

- 4c06b33: Published packages no longer include `devDependencies` in their npm registry manifest; CI strips `devDependencies` before `bun pm pack` so workspace-only dev tooling is not resolved at publish time.
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [4c06b33]
  - @prosemark/core@0.0.8

## 0.0.4

### Patch Changes

- Updated dependencies [182818f]
- Updated dependencies [40ad801]
  - @prosemark/core@0.0.7

## 0.0.3

### Patch Changes

- ce2ce1a: Fix spellcheck tooltip keyboard interactions by improving ArrowUp/ArrowDown navigation reliability, ensuring Enter activates the focused item, and restoring editor focus after selection.
- Updated dependencies [14c9eff]
- Updated dependencies [0208c90]
  - @prosemark/core@0.0.6

## 0.0.2

### Patch Changes

- 3c0e35c: Improve inline code rendering and theming consistency.
  - add and document `--pm-code-font` so code spans and fenced code blocks can use a custom monospace stack
  - keep inline code pill styling stable when spellcheck marks overlap code content
  - keep inline code marks visible during editing, and include backticks inside the code pill while editing
  - set spellcheck decorations to high precedence so spellcheck underlines render correctly within styled inline code

- b732e28: Improve editor state stability across ProseMark core and VS Code extensions.

  Key fixes include:
  - serialized webview-to-document updates to avoid race conditions during rapid edits
  - safer mismatch recovery and improved frontend error reporting in the VS Code extension
  - spellcheck decoration/state synchronization hardening to prevent stale out-of-range ranges
  - fenced-code selection stability improvements while preserving expected marker edit UX

- Updated dependencies [eb433ce]
- Updated dependencies [3c0e35c]
- Updated dependencies [7e1f596]
- Updated dependencies [8be2705]
- Updated dependencies [b732e28]
  - @prosemark/core@0.0.5

## 0.0.1

### Patch Changes

- 4ae4baf: Add basic spellcheck abilities
- 0e7b2b2: Added spellcheck tooltips
