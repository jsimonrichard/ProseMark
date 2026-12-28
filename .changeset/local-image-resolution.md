---
'vscode-prosemark': patch
---

Load local images in the VS Code editor. Relative paths, including `../`, now resolve against the Markdown document for images in the workspace or the document's Git or Jujutsu repository. This also applies to `<img>` tags in rendered HTML.
