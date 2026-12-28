# Plan: resolve local images in the VS Code extension

Status: implemented 2026-12-28, with changes from review that supersede the text below:

- **Decision 1:** the preview's defaults plus the document's enclosing Git repository (option C). `../` paths must work anywhere in the repository. Step 2 (the `prosemark.additionalImageRoots` setting) was dropped, so criterion 2's setting case no longer applies.
- **Decision 2:** yes, HTML `<img>` tags are fixed too.
- The repository is the nearest parent folder with a `.git` entry, found with `workspace.fs`. The Git extension API was checked first: `getRepositoryRoot` is newer than the minimum supported VS Code (1.90) and needs the Git extension enabled.
- MathJax output was checked and is the same with and without `<base>`.

## Goal

Local images in a Markdown document render in the ProseMark VS Code editor, as they do in VS Code's built-in Markdown preview, without giving the webview access to the whole filesystem.

## Findings

Both leads are confirmed, and both causes must be fixed:

1. `ImageWidget` sets the raw URL as `img.src`, so it resolves against the webview's own page.
2. `localResourceRoots` contains only extension folders, so local files are blocked even with a correct URL.

Tested in openvscode-server 1.109.5 with headless Chromium, using the built extension and patched scratch copies. The document was in `ws/docs dir/`. "Outside" means the document is not in any open workspace folder.

| Image URL                             | Today | Roots only | Roots + `<base>` | Same, outside |
| ------------------------------------- | ----- | ---------- | ---------------- | ------------- |
| `a.png`, `./sub/b.png`                | fail  | fail       | **ok**           | **ok**        |
| `../assets/c.png`                     | fail  | fail       | **ok**           | fail          |
| `my%20img.png`, `h%231.png`           | fail  | fail       | **ok**           | **ok**        |
| `sub\b.png`                           | fail  | fail       | **ok**           | **ok**        |
| Absolute POSIX path in the workspace  | fail  | fail       | **ok**           | fail          |
| `../../outside/d.png` (not in a root) | fail  | fail       | fail             | fail          |
| `file:///…` in the workspace          | fail  | fail       | fail             | fail          |
| `/assets/c.png` (workspace-relative)  | fail  | fail       | fail             | fail          |
| `<my img.png>`, `a\)b.png`            | fail  | fail       | fail             | fail          |
| `data:` and `http:`                   | ok    | ok         | ok               | ok            |
| HTML `<img src="a.png">`              | fail  | fail       | **ok**           | **ok**        |

## Principles

- **Use the platform mechanism, not a new core hook.** VS Code's Markdown preview puts `<base href="${webview.asWebviewUri(document.uri)}">` in its page. The browser then handles `..`, encoding and backslashes, and leaves remote and `data:` URLs alone. A resolver facet would reimplement that and add public API.
- **Core is unchanged**, so every other host behaves exactly as it does now.
- **Fail closed.** Files outside the allowed roots stay blocked. The filesystem root is never allowed by default.
- `asWebviewUri` handles non-`file` schemes. The test documents used `vscode-remote`.

## Reuse survey

- `ProseMarkEditor.#getHtmlForWebview()` in `apps/vscode-extensions/core/src/extension.ts`: extend with the `<base>` tag.
- `Core.getLocalResourceRoots()` in `src/sub-extensions/core.ts`: extend. `SubExtensionManager` already merges roots from all sub-extensions.
- `documentHistoryCommand.ts`: follow its pattern of a small helper with injected dependencies, testable without VS Code.
- `clickLinkHandler` facet: the model for a resolver facet, if one is ever needed. Not used here.

## Work

### 1. Base URL and default roots (one commit)

- Add the `<base>` tag.
- Allow the extension folder plus:
  - all workspace folders, if the document is in one of them;
  - otherwise, only the document's own folder.
- This is the built-in preview's default policy.
- Unit-test root selection: in a workspace, multi-root, outside a workspace, and a non-`file` scheme.
- Check that MathJax output and in-page `#fragment` links still work with `<base>`.
- Add a patch changeset for `vscode-prosemark`.

### 2. Opt-in extra roots (separate commit, only if Decision 1 is B)

- Add `prosemark.additionalImageRoots`: a list of absolute folders, empty by default.
- Give it `machine` scope, so a repository's settings cannot widen access.
- Reject relative entries with a visible error.
- Document the setting in the extension README, replacing its "does not contribute any settings" line.
- Add a minor changeset for `vscode-prosemark`.

## Decisions for the reviewer

### 1. Which folders may the webview read?

| Option                           | Covers                                               | Cost                                               |
| -------------------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| A. Preview defaults              | Workspace images, or the document's folder and below | Images elsewhere stay broken                       |
| **B. A + setting** (recommended) | Also any folder the user lists                       | One setting to maintain; the user must find it     |
| C. A + Git repository root       | Also the whole repo when only a subfolder is open    | Widens access silently; depends on Git detection   |
| D. Whole filesystem              | Everything                                           | Any script in the webview could read any user file |

The webview has scripts enabled and no Content Security Policy, and companion extensions run in it. DOMPurify sanitizes rendered HTML, but a bypass could read anything in the allowed roots and send it out. That is the main argument against D.

### 2. Is it fine that this also fixes HTML `<img>` tags?

`packages/render-html` has the same bug. `<base>` applies to the whole page, so step 1 fixes those tags with no change to that package. Avoiding that would take extra code.

## Out of scope

- `file:///` URLs and Windows drive paths (`C:\…`). `<base>` does not affect URLs that have a scheme, and `C:` parses as one. These would need a resolver hook.
- `/assets/c.png` meaning workspace-relative. The built-in preview does this. Here it means the filesystem root, matching ProseMark's link clicks.
- `<my img.png>` and backslash escapes. Core passes the Markdown syntax through undecoded, which breaks remote URLs in every host too. It is a separate core bug.
- Reference-style images (`![a][ref]`), which core does not render.
- Explaining why an image is blocked. The user sees the browser's broken-image icon.
- Adding a Content Security Policy.
- Updating roots in an open editor when workspace folders or the setting change. Reopening the editor applies them.

## Success criteria

1. Re-running the test matrix on the real build matches the "Roots + `<base>`" and "Same, outside" columns.
2. An image outside every allowed root stays blocked. With option B, listing its folder makes it load.
3. `data:` and remote images still load.
4. `packages/core` and `packages/render-html` have no diff.
5. New unit tests and `.claude/gate.sh full` pass.

## Not verified

- Desktop VS Code: it cannot start here because `libgtk-3` is missing.
- Windows, UNC paths, SSH/WSL remotes, and untitled or `git:` documents.
- MathJax with `<base>`. It is checked in step 1.
