# vscode-prosemark-latex-integration

## 0.0.7

### Patch Changes

- Updated dependencies [a7b105b]
  - @prosemark/latex@0.0.7

## 0.0.6

### Patch Changes

- @prosemark/latex@0.0.6

## 0.0.5

### Patch Changes

- ea4d2ce: Fix empty math widgets in stock VS Code by disabling MathJax SRE there (webview workers cannot `importScripts` extension resources). Keep SRE on in Cursor. Add `enableMathJaxA11y` / `preconfigureMathJaxLoader({ enableA11y })` for other hosts.
- Updated dependencies [26387ea]
- Updated dependencies [efa9cf3]
- Updated dependencies [ea4d2ce]
  - @prosemark/latex@0.0.5
  - @prosemark/vscode-extension-integrator@0.0.6

## 0.0.4

### Patch Changes

- da39c71: Fix LaTeX math rendering issue in the VS Code extension webview by self-hosting MathJax inside the extension instead of using a CDN.
- Updated dependencies [da39c71]
- Updated dependencies [da39c71]
  - @prosemark/vscode-extension-integrator@0.0.5
  - @prosemark/latex@0.0.4

## 0.0.3

### Patch Changes

- Updated dependencies [6b5b440]
  - @prosemark/vscode-extension-integrator@0.0.4
  - @prosemark/latex@0.0.3

## 0.0.2

### Patch Changes

- 24ca7ca: Bundle MathJax `tex-svg.js` into the webview with Vite and use `@prosemark/latex` `mathJaxLoadMode: 'static-import'` instead of copying the package and passing a webview URL.
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [24ca7ca]
- Updated dependencies [4c06b33]
  - @prosemark/latex@0.0.2
  - @prosemark/vscode-extension-integrator@0.0.3

## 0.0.1

### Patch Changes

- 6600ba2: Added **ProseMark LaTeX integration**: a companion extension that turns on math preview in the editor for `$...$` and `$$...$$` using MathJax.

  The main **ProseMark** extension now recommends this companion by default so a typical install still gets math rendering out of the box.

- 2f5166d: LaTeX/math integration now layers on top of other editor add-ons instead of replacing them, so math rendering works together with spell check and other integrations.
- Updated dependencies [182818f]
- Updated dependencies [6600ba2]
- Updated dependencies [6600ba2]
  - @prosemark/latex@0.0.1
  - @prosemark/vscode-extension-integrator@0.0.2
