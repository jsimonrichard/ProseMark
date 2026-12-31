# @prosemark/render-html

## 0.0.13

### Patch Changes

- Updated dependencies [b3429bd]
- Updated dependencies [a7b105b]
- Updated dependencies [41850ec]
- Updated dependencies [401ea91]
- Updated dependencies [d22cee8]
  - @prosemark/core@0.0.12

## 0.0.12

### Patch Changes

- Updated dependencies [c2ba715]
  - @prosemark/core@0.0.11

## 0.0.11

### Patch Changes

- a50efea: Open links inside HTML widgets through the shared `clickLinkHandler` facet (pointer and keyboard), while non-link clicks still place the editor cursor.
- a50efea: Render HTML-only paragraphs (for example a lone `<span>` or `<a>`) with the HTML block widget, wrapping inline roots in a `<div>` when needed.
- Updated dependencies [a50efea]
- Updated dependencies [6a9e9d9]
- Updated dependencies [6a9e9d9]
- Updated dependencies [e7704c3]
- Updated dependencies [efa9cf3]
  - @prosemark/core@0.0.10

## 0.0.10

### Patch Changes

- 6b5b440: Add package README files with install instructions, usage examples, and links to prosemark.com documentation.
- Updated dependencies [26b281c]
- Updated dependencies [6b5b440]
  - @prosemark/core@0.0.9

## 0.0.9

### Patch Changes

- 24ca7ca: Update `@codemirror/view` to `^6.42.1`.
- 4c06b33: Published packages no longer include `devDependencies` in their npm registry manifest; CI strips `devDependencies` before `bun pm pack` so workspace-only dev tooling is not resolved at publish time.
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [4c06b33]
  - @prosemark/core@0.0.8

## 0.0.8

### Patch Changes

- 8a09d04: Render folded HTML blocks as **block** replace widgets: outer `.cm-html-widget` uses padding (no vertical margin), inner `.cm-html-widget__content` uses `display: flow-root` to contain margins from rendered content. Call `requestMeasure` after DOM updates and on `ResizeObserver` resize. Set `proseMarkSkipAdjacentArrowReveal` on the decoration so arrow movement through blank lines after a block behaves normally (with `revealBlockOnArrowExtension` in core).
- Updated dependencies [182818f]
- Updated dependencies [40ad801]
  - @prosemark/core@0.0.7

## 0.0.7

### Patch Changes

- 14c9eff: Move HTML-specific markdown parsing for multi-line-break HTML blocks from `@prosemark/core` into `@prosemark/render-html`.

  `@prosemark/render-html` now exports `renderHtmlMarkdownSyntaxExtensions` for use alongside core markdown extensions, and integrations were updated to include both extension arrays.

- 0208c90: Add `eq()` methods to widget classes so unchanged widgets can reuse existing DOM nodes instead of re-rendering on unrelated editor updates. This reduces unnecessary widget churn and avoids repeated failed-image reload attempts when cursor movement does not change widget content.
- Updated dependencies [14c9eff]
- Updated dependencies [0208c90]
  - @prosemark/core@0.0.6

## 0.0.6

### Patch Changes

- Updated dependencies [eb433ce]
- Updated dependencies [3c0e35c]
- Updated dependencies [7e1f596]
- Updated dependencies [8be2705]
- Updated dependencies [b732e28]
  - @prosemark/core@0.0.5

## 0.0.5

### Patch Changes

- 07b95ec: Make it possible to arrow down/up into hidden content
- 07b95ec: Make it possible to view images while editing the image link (and support block-layout images)
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
- Updated dependencies [07b95ec]
  - @prosemark/core@0.0.4

# 0.0.4

Skipped (publishing error)

## 0.0.3

### Patch Changes

- b99496e: Change CI process so that workspace dependencies are correcly resolved during publishing
- Updated dependencies [b99496e]
  - @prosemark/core@0.0.3

## 0.0.2

### Patch Changes

- Updated dependencies [b3a35fb]
- Updated dependencies [b3a35fb]
  - @prosemark/core@0.0.2
