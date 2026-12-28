---
'@prosemark/core': patch
---

Set the bold weight of headings on a new `.cm-heading` class shared by all levels, so that everything in a heading is bold, including raw math source. A `fontWeight` set on heading tags in a `HighlightStyle` still takes precedence for heading text.
