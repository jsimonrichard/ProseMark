import { expect, test, type Page } from '@playwright/test';

const setDoc = async (page: Page, doc: string, cursor = doc.length) => {
  await page.goto('/');
  await page.waitForSelector('.cm-editor');
  await page.evaluate(
    ({ doc, cursor }) => {
      const view = window.debugEditor;
      if (!view) throw new Error('debugEditor missing');
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: doc },
        selection: { anchor: cursor },
      });
    },
    { doc, cursor },
  );
};

/** Font size of the first element matching `selector`, relative to body text. */
const relativeFontSize = async (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const content = el.closest('.cm-content');
      if (!content) throw new Error('expected element inside .cm-content');
      const px = (e: Element) =>
        Number.parseFloat(getComputedStyle(e).fontSize);
      return px(el) / px(content);
    });

test.describe('math in headings', () => {
  // The math widget inherits its size from its parent, so these do not depend
  // on MathJax having loaded.
  for (const { name, doc, scale } of [
    { name: 'ATX level 1', doc: '# Energy $x^2$', scale: 1.6 },
    { name: 'ATX level 2', doc: '## Energy $x^2$', scale: 1.4 },
    { name: 'ATX level 3', doc: '### Energy $x^2$', scale: 1.2 },
    { name: 'ATX level 4', doc: '#### Energy $x^2$', scale: 1 },
    { name: 'Setext level 1', doc: 'Energy $x^2$\n===', scale: 1.6 },
    { name: 'Setext starting with math', doc: '$x^2$ energy\n===', scale: 1.6 },
    { name: 'multi-line Setext', doc: 'Energy\n$x^2$\n---', scale: 1.4 },
    { name: 'blockquote', doc: '> # Energy $x^2$', scale: 1.6 },
    { name: 'list item', doc: '- # Energy $x^2$', scale: 1.6 },
    { name: 'paragraph', doc: 'Energy $x^2$', scale: 1 },
  ]) {
    test(`rendered math scales with its text: ${name}`, async ({ page }) => {
      await setDoc(page, `${doc}\n\nbody`);
      expect(await relativeFontSize(page, '.cm-latex-math')).toBeCloseTo(
        scale,
        3,
      );
    });
  }

  test('raw math source scales with the heading', async ({ page }) => {
    const doc = '# Energy $x^2$\n\nbody';
    await setDoc(page, doc, doc.indexOf('^'));
    await expect(page.locator('.cm-latex-math')).toHaveCount(0);

    const sizes = await page
      .locator('.cm-line')
      .first()
      .evaluate((line) => {
        const content = line.closest('.cm-content');
        if (!content) throw new Error('expected line inside .cm-content');
        const body = Number.parseFloat(getComputedStyle(content).fontSize);
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        const found: number[] = [];
        while (walker.nextNode()) {
          const parent = walker.currentNode.parentElement;
          if (!parent) throw new Error('expected text inside an element');
          found.push(
            Number.parseFloat(getComputedStyle(parent).fontSize) / body,
          );
        }
        return found;
      });

    expect(sizes.length).toBeGreaterThan(1);
    for (const size of sizes) expect(size).toBeCloseTo(1.6, 3);
  });

  test('list bullets on heading lines keep the body size', async ({ page }) => {
    await setDoc(page, '- # Energy $x^2$\n\nbody');
    expect(await relativeFontSize(page, '.cm-rendered-list-mark')).toBeCloseTo(
      1,
      3,
    );
  });

  test('heading size does not compound with inline styles', async ({
    page,
  }) => {
    await setDoc(page, '# Energy **bold** [link](https://a.example)\n\nbody');
    for (const text of ['Energy', 'bold', 'link']) {
      const size = await page
        .locator('.cm-line')
        .first()
        .getByText(text, { exact: true })
        .last()
        .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
      expect(size, text).toBeCloseTo(1.6 * 14.4, 2);
    }
  });

  test('inline code keeps its size relative to the surrounding text', async ({
    page,
  }) => {
    await setDoc(page, '# Energy `code`\n\nbody `code`\n\nend');
    const sizes = await page
      .locator('.cm-inline-code')
      .evaluateAll((els) =>
        els.map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
      );
    expect(sizes).toHaveLength(2);
    expect(sizes[0]).toBeCloseTo(1.6 * 12.8, 2);
    expect(sizes[1]).toBeCloseTo(12.8, 2);
  });

  test('quote borders inside a multi-line Setext heading are not scaled', async ({
    page,
  }) => {
    await setDoc(page, '> > Energy\n> > $x^2$ mass\n> > ===\n\nbody');
    const borders = page.locator('.cm-nested-blockquote-border');
    await expect(borders.first()).toBeAttached();
    const sizes = await borders.evaluateAll((els) =>
      els.map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
    );
    expect(sizes.length).toBeGreaterThanOrEqual(2);
    for (const size of sizes) expect(size).toBeCloseTo(14.4, 2);
    expect(await relativeFontSize(page, '.cm-latex-math')).toBeCloseTo(1.6, 3);
  });
});
