/**
 * Folders the webview may read for a document's local images:
 * the built-in Markdown preview's defaults (all workspace folders, or the
 * document's own folder when it is outside them) plus the enclosing
 * repository, so `../` paths work when only part of a repository is open.
 */
export async function documentResourceRoots<
  U extends { readonly path: string },
>(options: {
  documentUri: U;
  /** Undefined when the document is not inside any workspace folder. */
  workspaceFolders: readonly U[] | undefined;
  parentOf: (uri: U) => U;
  isRepositoryRoot: (folder: U) => Promise<boolean>;
}): Promise<U[]> {
  const { documentUri, workspaceFolders, parentOf, isRepositoryRoot } = options;
  const documentFolder = parentOf(documentUri);
  const roots = [...(workspaceFolders ?? [documentFolder])];

  // Stops before the filesystem root (its own parent), so that a stray
  // repository there can never expose the whole filesystem.
  let folder = documentFolder;
  let parent = parentOf(folder);
  while (parent.path !== folder.path) {
    if (await isRepositoryRoot(folder)) {
      roots.push(folder);
      break;
    }
    folder = parent;
    parent = parentOf(folder);
  }
  return roots;
}
