---
'@prosemark/core': patch
'@prosemark/latex': patch
---

Scale inline math, raw math source, and other inline widgets with the heading they are in. Heading sizes now come from `.cm-heading-1` … `.cm-heading-6` instead of `HighlightStyle` font sizes; if you override heading sizes with a `HighlightStyle`, move them to an `EditorView.theme` on those classes, or the two sizes will multiply.
