---
'@prosemark/core': patch
'@prosemark/latex': patch
---

Make math follow the font size of the content around it, in headings as well as body text. This covers both rendered inline math and raw math source, and other inline widgets such as emoji now scale with headings too.

Heading sizes now come from `.cm-heading-1` … `.cm-heading-6` instead of `HighlightStyle` font sizes; if you override heading sizes with a `HighlightStyle`, move them to an `EditorView.theme` on those classes, or the two sizes will multiply.

Add `wrappedNodeFacet` to `@prosemark/core`, for wrapping whole syntax nodes in an element with a class.
