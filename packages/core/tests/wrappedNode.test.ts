/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { EditorState, type Extension } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';
import { Decoration } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import {
  headingExtension,
  wrapExtension,
  wrappedNodeFacet,
} from '../lib/wrap/index.ts';

const createState = (doc: string, extension: Extension) =>
  EditorState.create({ doc, extensions: [markdown(), extension] });

const wrapped = (state: EditorState) => {
  const found: [string, string][] = [];
  state.field(wrapExtension).between(0, state.doc.length, (from, to, value) => {
    found.push([
      (value.spec as { class: string }).class,
      state.sliceDoc(from, to),
    ]);
  });
  return found;
};

describe('wrappedNodeFacet', () => {
  test('wraps nodes selected by name, list or predicate', () => {
    const state = createState('*a* **b** `c`', [
      wrappedNodeFacet.of({ nodeName: 'Emphasis', class: 'one' }),
      wrappedNodeFacet.of({ nodeName: ['StrongEmphasis'], class: 'two' }),
      wrappedNodeFacet.of({
        nodeName: (name) => name.startsWith('InlineC'),
        class: 'three',
      }),
    ]);
    expect(wrapped(state)).toEqual([
      ['one', '*a*'],
      ['two', '**b**'],
      ['three', '`c`'],
    ]);
  });

  test('wraps nested matches', () => {
    const state = createState('**a *b* c**', [
      wrappedNodeFacet.of({
        nodeName: ['Emphasis', 'StrongEmphasis'],
        class: 'x',
      }),
    ]);
    expect(wrapped(state)).toEqual([
      ['x', '**a *b* c**'],
      ['x', '*b*'],
    ]);
  });

  test('splits around skipped descendants', () => {
    const state = createState('> > a\n> > b\n> > ===', headingExtension);
    expect(wrapped(state)).toEqual([
      ['cm-heading cm-heading-1', 'a\n'],
      ['cm-heading cm-heading-1', ' b\n> > ==='],
    ]);
  });

  test('follows edits', () => {
    const state = createState('# a\n\n## b', headingExtension);
    const next = state.update({ changes: { from: 0, to: 2 } }).state;
    expect(wrapped(next)).toEqual([['cm-heading cm-heading-2', '## b']]);
  });

  test('keeps wrappers past the end of an unfinished parse', () => {
    const filler = `${'text '.repeat(20)}\n\n`.repeat(20_000);
    const doc = `# first\n\n${filler}# last`;
    // Start as if an earlier parse had reached the last heading.
    const known = Decoration.set(
      Decoration.mark({ class: 'cm-heading cm-heading-1' }).range(
        doc.length - '# last'.length,
        doc.length,
      ),
    );
    const state = createState(doc, [
      wrapExtension.init(() => known),
      headingExtension,
    ]);
    const next = state.update({ changes: { from: 0, insert: '#' } }).state;

    expect(syntaxTree(next).length).toBeLessThan(doc.length - 10);
    expect(wrapped(next)).toEqual([
      ['cm-heading cm-heading-2', '## first'],
      ['cm-heading cm-heading-1', '# last'],
    ]);
  });
});
