import {
  type EditorState,
  Facet,
  Prec,
  type Range,
  StateField,
} from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView } from '@codemirror/view';
import { syntaxTree } from '@codemirror/language';

export interface WrappedNodeSpec {
  nodeName: string | string[] | ((nodeName: string) => boolean);
  /** Class (or space-separated classes) of the wrapping element. */
  class: string;
  /** Descendant nodes to leave outside of the wrapper, which is split there. */
  subNodeNameToSkip?: string | string[];
}

const matchesName = (
  name: string,
  test: WrappedNodeSpec['nodeName'],
): boolean => {
  if (typeof test === 'function') return test(name);
  return Array.isArray(test) ? test.includes(name) : test === name;
};

const buildDecorations = (state: EditorState): Range<Decoration>[] => {
  const decorations: Range<Decoration>[] = [];
  const specs = state.facet(wrappedNodeFacet).map((spec) => ({
    ...spec,
    // Inclusive, to also wrap a widget at the very start or end of the node.
    mark: Decoration.mark({ class: spec.class, inclusive: true }),
  }));

  syntaxTree(state).iterate({
    enter: (node) => {
      for (const { nodeName, subNodeNameToSkip, mark } of specs) {
        if (!matchesName(node.name, nodeName)) continue;

        const wrap = (from: number, to: number) => {
          // Ignore blanks between skipped nodes: a mark there would touch, and
          // so wrap, a widget at the start of the next skipped node.
          if (state.sliceDoc(from, to).trim()) {
            decorations.push(mark.range(from, to));
          }
        };

        let from = node.from;
        if (subNodeNameToSkip) {
          node.node.cursor().iterate((child) => {
            if (!matchesName(child.name, subNodeNameToSkip)) return;
            wrap(from, child.from);
            from = child.to;
          });
        }
        wrap(from, node.to);
      }
    },
  });
  return decorations;
};

export const wrapExtension = StateField.define<DecorationSet>({
  create(state) {
    return Decoration.set(buildDecorations(state), true);
  },

  update(deco, tr) {
    const tree = syntaxTree(tr.state);
    if (
      !tr.docChanged &&
      tree === syntaxTree(tr.startState) &&
      tr.state.facet(wrappedNodeFacet) === tr.startState.facet(wrappedNodeFacet)
    ) {
      return deco;
    }
    // Wrappers can change the height of a line. Past the end of an unfinished
    // parse, keep the old ones so that the text there does not jump around.
    return deco.map(tr.changes).update({
      filter: (from) =>
        from >= tree.length && tree.length < tr.state.doc.length,
      add: buildDecorations(tr.state),
      sort: true,
    });
  },

  provide: (f) => EditorView.decorations.from(f),
});

/**
 * Wraps whole syntax nodes in an element with a class.
 *
 * Unlike a `HighlightStyle`, which styles individual text tokens, the wrapper
 * also contains widgets (rendered math, emoji, …) and nested-language tokens,
 * so they inherit its style.
 */
export const wrappedNodeFacet = Facet.define<
  WrappedNodeSpec,
  WrappedNodeSpec[]
>({
  combine(value: readonly WrappedNodeSpec[]) {
    return [...value];
  },
  // Low precedence, because CodeMirror only wraps a replace widget in marks of
  // lower precedence. This also puts wrappers outside of all other marks.
  enables: Prec.low(wrapExtension),
});
