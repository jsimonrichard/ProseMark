/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { EditorSelection, EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';
import {
  listItemVerticalMotionExtension,
  prosemarkMarkdownSyntaxExtensions,
} from '../lib/main.ts';
import { listItemTextStart } from '../lib/listItemVerticalMotion.ts';

const createState = (doc: string) =>
  EditorState.create({
    doc,
    extensions: [
      markdown({ extensions: [GFM, prosemarkMarkdownSyntaxExtensions] }),
      EditorState.allowMultipleSelections.of(true),
      listItemVerticalMotionExtension,
    ],
  });

/** A cursor as `EditorView.moveVertically` returns it: with a goal column. */
const verticalCursor = (pos: number, goalColumn = 6) =>
  EditorSelection.cursor(pos, 1, undefined, goalColumn);

describe('listItemTextStart', () => {
  test.each([
    ['bullet', '- ', 'text'],
    ['wide bullet', '-   ', 'text'],
    ['ordered', '10. ', 'text'],
    ['task', '- [x] ', 'text'],
    ['ordered task', '1. [ ] ', 'text'],
    ['quoted', '> - ', 'text'],
    ['two items on one line', '- - ', 'text'],
    ['empty item', '- ', ''],
    ['bare marker', '-', ''],
  ])('%s', (_name, prefix, text) => {
    expect(listItemTextStart(createState(prefix + text), 0)).toBe(
      prefix.length,
    );
  });

  test('nested item', () => {
    const doc = '- a\n  - b';
    expect(listItemTextStart(createState(doc), 4)).toBe(doc.indexOf('b'));
  });

  test.each([
    ['paragraph', 'text'],
    ['indented paragraph', '  text'],
    ['quote', '> text'],
    ['code fence', '```\n- text\n```'],
  ])('null for %s', (_name, doc) => {
    const state = createState(doc);
    expect(listItemTextStart(state, doc.indexOf('text'))).toBeNull();
  });
});

describe('vertical motion stops at list item text', () => {
  const doc = 'para\n- alpha\n- bravo';
  const alphaLine = doc.indexOf('- alpha');
  const alphaText = doc.indexOf('alpha');
  const bravoLine = doc.indexOf('- bravo');
  const bravoText = doc.indexOf('bravo');

  test.each([
    ['before the marker', alphaLine],
    ['after the marker', alphaLine + 1],
  ])(
    'a landing %s moves to the text, keeping the goal column',
    (_name, pos) => {
      const { main } = createState(doc).update({
        selection: EditorSelection.create([verticalCursor(pos)]),
      }).state.selection;
      expect(main.head).toBe(alphaText);
      expect(main.empty).toBe(true);
      expect(main.goalColumn).toBe(6);
    },
  );

  test('a landing inside the text is unchanged', () => {
    const { main } = createState(doc).update({
      selection: EditorSelection.create([verticalCursor(alphaText + 2, 40)]),
    }).state.selection;
    expect(main.head).toBe(alphaText + 2);
    expect(main.goalColumn).toBe(40);
  });

  test('moves without a goal column still reach the marker', () => {
    const { main } = createState(doc).update({
      selection: EditorSelection.cursor(alphaLine),
    }).state.selection;
    expect(main.head).toBe(alphaLine);
  });

  test('extended selections keep whole lines', () => {
    const { main } = createState(doc).update({
      selection: EditorSelection.create([
        EditorSelection.range(0, bravoLine, 6),
      ]),
    }).state.selection;
    expect(main.anchor).toBe(0);
    expect(main.head).toBe(bravoLine);
  });

  test('every cursor is clamped, and the transaction is otherwise kept', () => {
    const tr = createState(doc).update({
      selection: EditorSelection.create(
        [verticalCursor(alphaLine), verticalCursor(bravoLine)],
        1,
      ),
      scrollIntoView: true,
      userEvent: 'select',
    });
    expect(tr.state.selection.ranges.map((r) => r.head)).toEqual([
      alphaText,
      bravoText,
    ]);
    expect(tr.state.selection.mainIndex).toBe(1);
    expect(tr.scrollIntoView).toBe(true);
    expect(tr.isUserEvent('select')).toBe(true);
  });
});
