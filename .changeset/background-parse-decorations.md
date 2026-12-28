---
'@prosemark/core': patch
---

Fix code fence and block quote styling staying missing after opening a longer document until the next scroll or edit. Both now update when CodeMirror finishes parsing in the background, and block quote styling no longer waits for an unrelated editor update to appear.
