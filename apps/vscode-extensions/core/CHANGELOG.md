# vscode-prosemark

## 0.0.14

### Patch Changes

- c5670f8: Load local images in the VS Code editor. Relative paths, including `../`, now resolve against the Markdown document for images in the workspace or the document's Git or Jujutsu repository. This also applies to `<img>` tags in rendered HTML.
- Updated dependencies [b3429bd]
- Updated dependencies [a7b105b]
- Updated dependencies [41850ec]
- Updated dependencies [401ea91]
- Updated dependencies [d22cee8]
  - @prosemark/core@0.0.12
  - @prosemark/latex@0.0.7
  - @prosemark/render-html@0.0.13

## 0.0.13

### Patch Changes

- Updated dependencies [c2ba715]
  - @prosemark/core@0.0.11
  - @prosemark/latex@0.0.6
  - @prosemark/render-html@0.0.12

## 0.0.12

### Patch Changes

- 26387ea: Add nested TeX highlighting inside `$...$` / `$$...$$` via `latexMathNestedHighlightExtension` (`stexMath` + `parseMixed`), export `latexLanguageDescription` for fenced LaTeX blocks, and style delimiters / braces / commands in `latexMarkdownSyntaxTheme`. Wire the nested parser into the VS Code webview.
- efa9cf3: Fix custom-editor undo: the VS Code TextDocument owns undo/redo (the webview forwards Mod-z/y and skips CodeMirror document history), keep the caret on the edit through document sync at the end of the mapped range, and drop late applyEdit echoes so typed text cannot race back into the webview.
- Updated dependencies [a50efea]
- Updated dependencies [a50efea]
- Updated dependencies [a50efea]
- Updated dependencies [26387ea]
- Updated dependencies [e7704c3]
- Updated dependencies [6a9e9d9]
- Updated dependencies [6a9e9d9]
- Updated dependencies [e7704c3]
- Updated dependencies [efa9cf3]
- Updated dependencies [ea4d2ce]
  - @prosemark/core@0.0.10
  - @prosemark/render-html@0.0.11
  - @prosemark/latex@0.0.5
  - @prosemark/paste-rich-text@0.0.6
  - @prosemark/vscode-extension-integrator@0.0.6

## 0.0.11

### Patch Changes

- Updated dependencies [da39c71]
  - @prosemark/vscode-extension-integrator@0.0.5

## 0.0.10

### Patch Changes

- Updated dependencies [26b281c]
- Updated dependencies [6b5b440]
  - @prosemark/core@0.0.9
  - @prosemark/render-html@0.0.10
  - @prosemark/paste-rich-text@0.0.5
  - @prosemark/vscode-extension-integrator@0.0.4

## 0.0.9

### Patch Changes

- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [4c06b33]
  - @prosemark/core@0.0.8
  - @prosemark/paste-rich-text@0.0.4
  - @prosemark/render-html@0.0.9
  - @prosemark/vscode-extension-integrator@0.0.3

## 0.0.8

### Patch Changes

- 6600ba2: Added **ProseMark LaTeX integration**: a companion extension that turns on math preview in the editor for `$...$` and `$$...$$` using MathJax.

  The main **ProseMark** extension now recommends this companion by default so a typical install still gets math rendering out of the box.

- 2f5166d: Compatibility update so new companion extensions (like **ProseMark LaTeX integration**) can plug in without needing a new release of the core extension for every integration.
- 2f5166d: Improved compatibility between the main ProseMark extension and add-ons that extend the editor (for example math rendering): the preview now shares the same internals other integrations expect.
- Updated dependencies [182818f]
- Updated dependencies [6600ba2]
- Updated dependencies [40ad801]
- Updated dependencies [8a09d04]
- Updated dependencies [6600ba2]
  - @prosemark/core@0.0.7
  - @prosemark/vscode-extension-integrator@0.0.2
  - @prosemark/render-html@0.0.8

## 0.0.7

### Patch Changes

- 6d9c326: Updated build system to use vite instead of tsdown for the webviews
- Updated dependencies [14c9eff]
- Updated dependencies [0208c90]
  - @prosemark/core@0.0.6
  - @prosemark/render-html@0.0.7

## 0.0.6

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

- cb9d1f7: Enable continuous delivery for ProseMark VS Code extensions via the changeset release workflow.

  This wires extension publishing into release automation and adds a local dry-run mode for pre-merge verification.

- Updated dependencies [eb433ce]
- Updated dependencies [3c0e35c]
- Updated dependencies [7e1f596]
- Updated dependencies [8be2705]
- Updated dependencies [aa619dd]
- Updated dependencies [b732e28]
  - @prosemark/core@0.0.5
  - @prosemark/paste-rich-text@0.0.3
  - @prosemark/render-html@0.0.6

## 0.0.5

### Patch Changes

- 358c360: Reload editors when a new sub-extension is registered
- 4ae4baf: Add basic spellcheck abilities
- 0e7b2b2: Create a sub extension system allowing secondary vscode extensions to provide the main extension with additional functionality
- Updated dependencies [358c360]
- Updated dependencies [0e7b2b2]
  - @prosemark/vscode-extension-integrator@0.0.1

## 0.0.4

### Patch Changes

- 07b95ec: Fix horizontal rule styling
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
  - @prosemark/core@0.0.4
  - @prosemark/render-html@0.0.4

## 0.0.3

### Patch Changes

- c1729f8: Fix a bug causing a single text document update to apply to all open editors
- cae962e: Fix a bug in diff mode that repeatedly grabbed focus

## 0.0.2

### Patch Changes

- b3a35fb: - Add a VS Code Extension using ProseMark to edit markdown files
  - Make the link click handler in @prosemark/core configurable
- b3a35fb: Grab focus whenever the editor is opened or displayed
- b3a35fb: Add padding so that the bottom line of the editor content can be centered in the viewport
- b3a35fb: Add word and character counts indicator to status bar when editing markdown files
- b3a35fb: Fixed bug causing autoformating (and other VS Code initiated document changes) to mis-edit the text displayed in the webview.
- b3a35fb: Can paste rich text into editor
- b3a35fb: Changed the minimum VS Code version requirement to something more reasonable (1.90.0)
