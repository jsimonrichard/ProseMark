import { syntaxTree } from '@codemirror/language';
import {
  EditorSelection,
  EditorState,
  type SelectionRange,
  type Transaction,
} from '@codemirror/state';

/**
 * Where the text of a list item starting on the line at `pos` begins: after its
 * list mark(s), task marker, and the whitespace that follows them. Null when no
 * list item starts on that line.
 */
export const listItemTextStart = (
  state: EditorState,
  pos: number,
): number | null => {
  const line = state.doc.lineAt(pos);
  const markerEnds: number[] = [];
  syntaxTree(state).iterate({
    from: line.from,
    to: line.to,
    enter: (node) => {
      if (node.name === 'ListMark' || node.name === 'TaskMarker') {
        markerEnds.push(node.to);
      }
    },
  });
  const markerEnd = markerEnds.at(-1);
  if (markerEnd === undefined) return null;

  const afterMarker = state.sliceDoc(markerEnd, line.to);
  return line.to - afterMarker.trimStart().length;
};

const clampToListItemText = (
  state: EditorState,
  range: SelectionRange,
): SelectionRange => {
  // CodeMirror sets a goal column on vertical motion only, so Left, Home,
  // clicks and programmatic selections can still reach the marker. Extended
  // selections keep their head: "whole lines" has to include the markers.
  if (!range.empty || range.goalColumn === undefined) return range;

  const textStart = listItemTextStart(state, range.head);
  if (textStart == null || range.head >= textStart) return range;
  return EditorSelection.cursor(textStart, 1, undefined, range.goalColumn);
};

const keepVerticalMotionInListItemText = (tr: Transaction) => {
  if (tr.docChanged || !tr.selection) return tr;

  const { ranges, mainIndex } = tr.selection;
  const clamped = ranges.map((range) =>
    clampToListItemText(tr.startState, range),
  );
  if (clamped.every((range, i) => range === ranges[i])) return tr;
  return [tr, { selection: EditorSelection.create(clamped, mainIndex) }];
};

/**
 * Stops vertical cursor motion at the start of a list item's text instead of
 * before (or inside) its marker. The goal column is kept, so moving on to a line
 * outside the list returns to the original horizontal position.
 *
 * `EditorView.atomicRanges` does not cover this: it only moves positions
 * strictly inside a range, and it would apply to horizontal motion too.
 */
export const listItemVerticalMotionExtension = EditorState.transactionFilter.of(
  keepVerticalMotionInListItemText,
);
