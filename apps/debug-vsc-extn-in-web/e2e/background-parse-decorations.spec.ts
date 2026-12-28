import { expect, test, type Page } from '@playwright/test';

// CodeMirror parses only the first 3000 characters synchronously when a
// document opens; the rest is parsed in the background.
const FILLER = `${'Plain words here. '.repeat(20)}\n\n`.repeat(10);

// Tall enough that the whole document is in the viewport from the start. No
// viewport change can then rebuild the decorations and mask a stale tree.
test.use({ viewport: { width: 1600, height: 4000 } });

/**
 * Opens a document and waits for the background parse, without editing,
 * selecting, or scrolling. The hide extension already follows the syntax tree,
 * so its marks on the trailing block show when that block has been parsed.
 */
const openAndAwaitBackgroundParse = async (page: Page, block: string) => {
  await page.goto('/');
  await page.waitForSelector('.cm-editor');
  const initial = await page.evaluate((doc) => {
    const view = window.debugEditor;
    if (!view || !window.openDebugDocument) {
      throw new Error('debug editor missing');
    }
    window.openDebugDocument(doc);
    // Reading coordinates flushes the pending measure, settling the viewport.
    view.coordsAtPos(0);
    return {
      hideMarks: view.contentDOM.querySelectorAll('.cm-transparent-token')
        .length,
      viewportTo: view.viewport.to,
      docLength: view.state.doc.length,
    };
  }, `${FILLER}${block}\n\nend\n`);

  expect(initial.hideMarks, 'initial parse must be incomplete').toBe(0);
  expect(initial.viewportTo).toBe(initial.docLength);
  await expect(page.locator('.cm-transparent-token')).not.toHaveCount(0);
};

test.describe('decorations after the background parse on open', () => {
  test('styles code fences', async ({ page }) => {
    await openAndAwaitBackgroundParse(page, '```js\nconst x = 1;\n```');

    await expect(page.locator('.cm-fenced-code-line')).toHaveCount(3);
    await expect(page.locator('.cm-code-block-info')).toHaveCount(1);
  });

  test('styles block quotes', async ({ page }) => {
    await openAndAwaitBackgroundParse(page, '> quoted\n> > nested');

    await expect(page.locator('.cm-blockquote-line')).toHaveCount(2);
    await expect(page.locator('.cm-nested-blockquote-border')).toHaveCount(1);
  });
});
