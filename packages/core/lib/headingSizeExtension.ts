import { syntaxTree } from '@codemirror/language';
import { type Extension, Prec, RangeSetBuilder } from '@codemirror/state';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view';
import { getStyleTags, tagHighlighter, tags } from '@lezer/highlight';

const headingClasses = tagHighlighter([
  { tag: tags.heading1, class: 'cm-heading-1' },
  { tag: tags.heading2, class: 'cm-heading-2' },
  { tag: tags.heading3, class: 'cm-heading-3' },
  { tag: tags.heading4, class: 'cm-heading-4' },
  { tag: tags.heading5, class: 'cm-heading-5' },
  { tag: tags.heading6, class: 'cm-heading-6' },
]);

// A base theme, so any `EditorView.theme` can override the sizes.
const headingSizeTheme = EditorView.baseTheme({
  '.cm-heading-1': { fontSize: '1.6em' },
  '.cm-heading-2': { fontSize: '1.4em' },
  '.cm-heading-3': { fontSize: '1.2em' },
});

const buildHeadingMarks = (view: EditorView): DecorationSet => {
  const builder = new RangeSetBuilder<Decoration>();
  for (const { from, to } of view.visibleRanges) {
    syntaxTree(view.state).iterate({
      from,
      to,
      enter: (node) => {
        const rule = getStyleTags(node);
        const headingClass = rule && headingClasses.style(rule.tags);
        if (!headingClass) return;

        const mark = Decoration.mark({
          class: headingClass,
          // Also wrap a widget at the very start of the heading.
          inclusive: true,
        });
        const addMark = (markFrom: number, markTo: number) => {
          const start = Math.max(from, markFrom);
          const end = Math.min(to, markTo);
          // Skip the blank between nested quote marks: a mark there would touch,
          // and so enlarge, the nested quote's border widget.
          if (view.state.sliceDoc(start, end).trim()) {
            builder.add(start, end, mark);
          }
        };

        // A quoted multi-line Setext heading contains the quote marks of its
        // continuation lines, which are not heading text.
        let textFrom = node.from;
        node.node.cursor().iterate((child) => {
          if (child.name !== 'QuoteMark') return;
          addMark(textFrom, child.from);
          textFrom = child.to;
        });
        addMark(textFrom, node.to);
        return false;
      },
    });
  }
  return builder.finish();
};

const headingMarks = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    decoratedTo: number;

    constructor(view: EditorView) {
      this.decorations = buildHeadingMarks(view);
      this.decoratedTo = view.viewport.to;
    }

    // Same policy as CodeMirror's own syntax highlighter: while a parse is
    // still catching up with an edit, keep the mapped marks instead of dropping
    // the ones below it (which would make heading heights flicker).
    update(u: ViewUpdate) {
      const tree = syntaxTree(u.state);
      const { viewport } = u.view;
      const decoratedTo = u.changes.mapPos(this.decoratedTo, 1);
      if (tree.length < viewport.to && decoratedTo >= viewport.to) {
        this.decorations = this.decorations.map(u.changes);
        this.decoratedTo = decoratedTo;
      } else if (tree !== syntaxTree(u.startState) || u.viewportChanged) {
        this.decorations = buildHeadingMarks(u.view);
        this.decoratedTo = viewport.to;
      }
    }
  },
  { decorations: (v) => v.decorations },
);

/**
 * Sizes headings with one continuous mark per heading.
 *
 * A `HighlightStyle` cannot do this: it styles individual text tokens, so it
 * skips widgets (rendered math, images, …) and nested-language tokens (raw TeX).
 * Everything inside the mark inherits its size instead. List bullets and quote
 * marks are not part of the mark and keep the body size.
 *
 * `Prec.low` because CodeMirror only wraps a replace widget in marks of lower
 * precedence. It also makes this the outermost mark, so inline styles that set
 * a font size must use `em` to scale with the heading.
 */
export const headingSizeExtension: Extension = [
  Prec.low(headingMarks),
  headingSizeTheme,
];
