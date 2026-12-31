# @prosemark/core

## 0.0.12

### Patch Changes

- b3429bd: Fix code fence and block quote styling staying missing after opening a longer document until the next scroll or edit. Both now update when CodeMirror finishes parsing in the background, and block quote styling no longer waits for an unrelated editor update to appear.
- a7b105b: Make math follow the font size of the content around it, in headings as well as body text. This covers both rendered inline math and raw math source, and other inline widgets such as emoji now scale with headings too.

  Heading sizes now come from `.cm-heading-1` … `.cm-heading-6` instead of `HighlightStyle` font sizes; if you override heading sizes with a `HighlightStyle`, move them to an `EditorView.theme` on those classes, or the two sizes will multiply.

  Add `wrappedNodeFacet` to `@prosemark/core`, for wrapping whole syntax nodes in an element with a class.

- 41850ec: Set the bold weight of headings on a new `.cm-heading` class shared by all levels, so that everything in a heading is bold, including raw math source. A `fontWeight` set on heading tags in a `HighlightStyle` still takes precedence for heading text.
- 401ea91: Add `listItemVerticalMotionExtension` (included in `prosemarkBasicSetup`): moving the cursor up or down onto a list item stops at the start of its text instead of before the marker. Left, Home, clicks, and Shift selections can still reach the marker.
- d22cee8: Keep the horizontal cursor position when moving up or down onto a line that starts with a bullet, task checkbox, emoji, or inline image. Only folded block widgets (horizontal rules, block images, math and HTML blocks) are now entered by vertical movement.

## 0.0.11

### Patch Changes

- c2ba715: Fix click-and-drag text selection when `hideExtension` is active: the hide `mouseSelectionStyle` now expands the range like CodeMirror's default instead of only moving the cursor.

## 0.0.10

### Patch Changes

- a50efea: Make `clickLinkHandler` last-wins so a host handler replaces `defaultClickLinkHandler`.
- 6a9e9d9: Reveal folded replace-widgets on one-step vertical moves: ArrowUp/Down when the caret is on a reveal trigger, and vim `j`/`k` (including multi-line HTML/math skips from that trigger only—not pointer jumps).
- 6a9e9d9: Suppress ProseMark fold decorations inside traditional language folds so nested widgets (e.g. images) do not paint through a collapsed section.
- e7704c3: Add `visiblePosAtCoords` so pointer selection maps past font-size-0 hide marks (discrete `coordsForChar` hit-test), wire it through `hideExtension`, document it for hide hosts, and keep autolink-style link labels visible when the label is itself a `URL` node.
- efa9cf3: Fix custom-editor undo: the VS Code TextDocument owns undo/redo (the webview forwards Mod-z/y and skips CodeMirror document history), keep the caret on the edit through document sync at the end of the mapped range, and drop late applyEdit echoes so typed text cannot race back into the webview.

## 0.0.9

### Patch Changes

- 26b281c: Fix 1–2px soft-indent misalignment on top-level list items when text wraps.

  Measure prefix width from the line text-indent origin (line box + 6px) instead of
  widget or prefix-character coordinates, so hanging-indent math matches layout.

- 6b5b440: Add package README files with install instructions, usage examples, and links to prosemark.com documentation.

## 0.0.8

### Patch Changes

- 24ca7ca: Update `@codemirror/view` to `^6.42.1`.
- 24ca7ca: Parse `$$...$$` display math as a single block-level `Math` node when the formula contains blank lines, matching the multi-line HTML block continuation behavior.
- 24ca7ca: Fix soft-indent layout when inline `$...$` math appears on list, blockquote, task, or indented lines.

  `@prosemark/latex` renders inline math as `display: inline` on `cm-soft-indent-line` so hanging indent does not misplace MathJax widgets.

- 4c06b33: Published packages no longer include `devDependencies` in their npm registry manifest; CI strips `devDependencies` before `bun pm pack` so workspace-only dev tooling is not resolved at publish time.

## 0.0.7

### Patch Changes

- 182818f: Add **`mathMarkdownSyntaxExtension`** to `@prosemark/core`: Lezer nodes **`Math`**, **`MathMark`**, **`MathFormula`** for `$...$` / `$$...$$`, exported tags **`mathDelimiterTag`** / **`mathFormulaTag`**, included in **`prosemarkMarkdownSyntaxExtensions`**. Add **`@lezer/highlight`** as a core dependency.

  Add **`@prosemark/latex`**: MathJax widgets for those **`Math`** nodes, delimiter/formula highlighting theme, optional LRU render cache, **`requestMeasure`** / **`ResizeObserver`** for block math. Re-export the syntax as **`latexMath*`** for consumers who only install latex. Hybrid display rules: `$$...$$` always block; padded single-dollar block; tight single-dollar inline.

  Skip adjacent-line arrow jumps for math replace widgets (`proseMarkSkipAdjacentArrowReveal`) so moving up through blank lines after math behaves normally.

  Rebuild the fold gutter when geometry changes (`foldGutter({ foldingChanged: (u) => u.geometryChanged })`) so async block-widget height updates do not leave fold markers misaligned with lines.

- 40ad801: Add Markdown formatting shortcuts to `prosemarkBasicSetup`: Mod-b (bold), Mod-i (italic with `_` delimiters), Mod-backtick (inline code), Mod-k (wrap selection as link label in `[text]()` with the cursor in the URL), and Mod-Shift-x (strikethrough when GFM is enabled). Export `prosemarkMarkdownFormattingKeymap` and `prosemarkMarkdownFormattingKeymapExtension` for custom setups.

## 0.0.6

### Patch Changes

- 14c9eff: Move HTML-specific markdown parsing for multi-line-break HTML blocks from `@prosemark/core` into `@prosemark/render-html`.

  `@prosemark/render-html` now exports `renderHtmlMarkdownSyntaxExtensions` for use alongside core markdown extensions, and integrations were updated to include both extension arrays.

- 0208c90: Add `eq()` methods to widget classes so unchanged widgets can reuse existing DOM nodes instead of re-rendering on unrelated editor updates. This reduces unnecessary widget churn and avoids repeated failed-image reload attempts when cursor movement does not change widget content.

## 0.0.5

### Patch Changes

- eb433ce: Fix soft-indent jitter described in issue #96 by rendering tab characters with a fixed-width widget (4ch), keeping indent measurements stable.
- 3c0e35c: Improve inline code rendering and theming consistency.
  - add and document `--pm-code-font` so code spans and fenced code blocks can use a custom monospace stack
  - keep inline code pill styling stable when spellcheck marks overlap code content
  - keep inline code marks visible during editing, and include backticks inside the code pill while editing
  - set spellcheck decorations to high precedence so spellcheck underlines render correctly within styled inline code

- 7e1f596: Refactor markdown-specific logic into a dedicated `lib/markdown` module with
  centralized exports for tags and markdown syntax extensions.

  Parse YAML frontmatter using a dedicated `Frontmatter` node (instead of
  reusing fenced-code metadata), and simplify detection to require a top-line
  `---` with a closing `---` later in the document.

  Include the nested-link-as-plain-text extension in the default markdown
  extension bundle so nested link syntax inside link labels is handled
  consistently.

- 8be2705: Treat nested markdown links inside link text as plain text instead of parsing
  them as inner links, while preserving other inline formatting like bold text.
- b732e28: Improve editor state stability across ProseMark core and VS Code extensions.

  Key fixes include:
  - serialized webview-to-document updates to avoid race conditions during rapid edits
  - safer mismatch recovery and improved frontend error reporting in the VS Code extension
  - spellcheck decoration/state synchronization hardening to prevent stale out-of-range ranges
  - fenced-code selection stability improvements while preserving expected marker edit UX

## 0.0.4

### Patch Changes

- 07b95ec: Set up soft indentation for paragraphs, lists, tasks, and blockquotes
- 07b95ec: Support em- and en-dashes
- 07b95ec: Fix horizontal rule styling
- 07b95ec: Make it possible to arrow down/up into hidden content
- 07b95ec: Make it possible to view images while editing the image link (and support block-layout images)
- 07b95ec: Improved the formatting of and the syntax hiding for blockquotes

## 0.0.3

### Patch Changes

- b99496e: Change CI process so that workspace dependencies are correcly resolved during publishing

## 0.0.2

### Patch Changes

- b3a35fb: Use latest version of @lezer/common
- b3a35fb: - Add a VS Code Extension using ProseMark to edit markdown files
  - Make the link click handler in @prosemark/core configurable
