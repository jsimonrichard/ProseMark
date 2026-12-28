import { expect, test, type Page } from '@playwright/test';

/** Replace the document with `marked`, putting the cursor at its `|`. */
const setDoc = async (page: Page, marked: string) => {
  const cursor = marked.indexOf('|');
  if (cursor < 0) throw new Error('expected a | cursor in the fixture');
  await page.goto('/');
  await page.waitForSelector('.cm-editor');
  await page.evaluate(
    ({ doc, cursor }) => {
      const view = window.debugEditor;
      if (!view) throw new Error('debugEditor missing');
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: doc },
      });
      view.dispatch({ selection: { anchor: cursor } });
      view.focus();
    },
    { doc: marked.replace('|', ''), cursor },
  );
  // Soft indent settles over a couple of measure rounds.
  await page.waitForTimeout(200);
};

/** The cursor's line, with `|` at the cursor. */
const cursorLine = (page: Page) =>
  page.evaluate(() => {
    const view = window.debugEditor;
    if (!view) throw new Error('debugEditor missing');
    const { head } = view.state.selection.main;
    const line = view.state.doc.lineAt(head);
    const column = head - line.from;
    return `${line.text.slice(0, column)}|${line.text.slice(column)}`;
  });

const expectPresses = async (page: Page, presses: [string, string][]) => {
  for (const [key, expected] of presses) {
    await page.keyboard.press(key);
    expect(await cursorLine(page), `after ${key}`).toBe(expected);
  }
};

test.describe('vertical motion through lists keeps the column', () => {
  test('bullets', async ({ page }) => {
    await setDoc(page, '- al|aa\n- alaa\n- alaa');
    await expectPresses(page, [
      ['ArrowDown', '- al|aa'],
      ['ArrowDown', '- al|aa'],
      ['ArrowUp', '- al|aa'],
      ['ArrowUp', '- al|aa'],
    ]);
  });

  test('tasks', async ({ page }) => {
    await setDoc(page, '- [ ] al|aa\n- [x] alaa');
    await expectPresses(page, [
      ['ArrowDown', '- [x] al|aa'],
      ['ArrowUp', '- [ ] al|aa'],
    ]);
  });

  test('across a shorter item', async ({ page }) => {
    await setDoc(page, '- same text he|re\n- x\n- same text here');
    await expectPresses(page, [
      ['ArrowDown', '- x|'],
      ['ArrowDown', '- same text he|re'],
      ['ArrowUp', '- x|'],
      ['ArrowUp', '- same text he|re'],
    ]);
  });

  test('visits every row of a wrapped item', async ({ page }) => {
    const long = 'word '.repeat(80).trim();
    await setDoc(page, `- wo|rd ${long}\n- last`);
    await page.keyboard.press('ArrowDown');
    expect(await cursorLine(page)).toMatch(/^- word .+\|/);
  });
});

test.describe('vertical motion stops at the start of list item text', () => {
  test('every marker kind, then back to the original column', async ({
    page,
  }) => {
    await setDoc(page, '|para\n- a\n  - b\n- [ ] c\n- \n\n1. d\n\nend');
    await expectPresses(page, [
      ['ArrowDown', '- |a'],
      ['ArrowDown', '  - |b'],
      ['ArrowDown', '- [ ] |c'],
      ['ArrowDown', '- |'],
      ['ArrowDown', '|'],
      ['ArrowDown', '1. |d'],
      ['ArrowDown', '|'],
      ['ArrowDown', '|end'],
      ['ArrowUp', '|'],
      ['ArrowUp', '1. |d'],
    ]);
  });

  test('Home and Left still reach the marker', async ({ page }) => {
    await setDoc(page, '|para\n- a');
    await expectPresses(page, [
      ['ArrowDown', '- |a'],
      ['ArrowLeft', '-| a'],
      ['ArrowLeft', '|- a'],
      ['ArrowUp', '|para'],
      ['ArrowDown', '- |a'],
      ['Home', '|- a'],
    ]);
  });

  test('Shift+ArrowDown can select whole list lines', async ({ page }) => {
    await setDoc(page, '|- a\n- b');
    await expectPresses(page, [['Shift+ArrowDown', '|- b']]);
  });
});
