import { EditorView } from '@codemirror/view';
import type { Extension } from '@codemirror/state';
import { wrappedNodeFacet } from './core';

// A base theme, so any `EditorView.theme` can override it. Inline styles
// that set a font size must use `em` to scale with the heading.
const headingTheme = EditorView.baseTheme({
  '.cm-heading': { fontWeight: 'bold' },
  '.cm-heading-1': { fontSize: '1.6em' },
  '.cm-heading-2': { fontSize: '1.4em' },
  '.cm-heading-3': { fontSize: '1.2em' },
});

export const headingExtension: Extension = [
  [1, 2, 3, 4, 5, 6].map((level) =>
    wrappedNodeFacet.of({
      nodeName: [
        `ATXHeading${level.toString()}`,
        `SetextHeading${level.toString()}`,
      ],
      class: `cm-heading cm-heading-${level.toString()}`,
      // A quoted multi-line Setext heading contains the quote marks of its
      // continuation lines, which are not heading text.
      subNodeNameToSkip: 'QuoteMark',
    }),
  ),
  headingTheme,
];
