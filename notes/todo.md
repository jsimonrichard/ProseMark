# To do

Remaining tasks as of 2026-12-28, roughly in suggested order. Causes come from
reading the code and have not been reproduced unless stated.

Not listed because work has started on separate branches: late rendering on
open, local images, math size in headings, and arrow down in lists.

## Next

- [ ] **ProseMark takes over the diff view**
      ([#23](https://github.com/jsimonrichard/ProseMark/issues/23)). It should
      fall back to the default diff editor. A commenter also reports that locked
      files, such as the old side of a diff, can be edited.
- [ ] **Switch indent size from the status bar** (VS Code).
  - Settings are read once at startup, without per-file or per-language
    overrides (`#getInitConfig` in
    `apps/vscode-extensions/core/src/sub-extensions/core.ts`).
  - `setDynamicConfig` in the webview appends config, so later values would lose
    to the first. It probably needs a `Compartment`.
  - Tabs are hardcoded to 4 characters in
    `packages/core/lib/tabWidthExtension.ts`. Settle draft PR
    [#123](https://github.com/jsimonrichard/ProseMark/pull/123) first, since it
    changes the same code.
- [ ] **Focus is lost when returning to VS Code**, often in Hyprland. The host
      refocuses the editor only when a hidden tab becomes visible, not when the
      window regains focus. Needs testing in Hyprland.
- [ ] **Code fence-based extensions, like Mermaid.** `foldableSyntaxFacet`
      already supports block widgets, so this can be an opt-in package like
      `packages/latex`.

## Needs a decision

- [ ] **Typst ProseMark extension.** Revive or close draft PR
      [#125](https://github.com/jsimonrichard/ProseMark/pull/125), which is 51
      commits behind `main` and conflicts in 6 files.
- [ ] **Typst VS Code extension (integration).** Depends on the item above.
- [ ] **Keep the main docs in line with the released version.** The original
      idea was a dev branch. Deploying docs from a branch that moves only on
      release may be simpler, since the CI and release workflows are tied to
      `main`.
- [ ] **Logo** ([#110](https://github.com/jsimonrichard/ProseMark/issues/110)).
      The issue has several prototypes.
- [ ] **Check out other related projects.** The original task has 4 subtasks
      that are not recorded here.

## Probably blocked by VS Code

These likely need a change in VS Code itself (`microsoft/vscode`), not in
ProseMark.

- [ ] **Highlight/jump during search** (VS Code). No known API passes the
      clicked search result to a custom text editor. See
      [vscode-discussions #2621](https://github.com/microsoft/vscode-discussions/discussions/2621);
      its proposed answer uses an `options` argument that is not in the provider
      signature we implement. Finding text within an open file is separate and
      doable.
- [ ] **"Failed to start service worker: Document in invalid state"** (VS Code).
      Seems to happen when restoring a ProseMark editor from a previous session.
      Possibly a general VS Code webview bug; check the `microsoft/vscode` issues
      first.
