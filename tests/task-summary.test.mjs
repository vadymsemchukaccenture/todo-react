import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:4179';
let server;
let browser;

before(async () => {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], { stdio: 'ignore' });
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const response = await fetch(origin);
      if (response.ok) break;
    } catch { /* Wait for the local server. */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (attempt === 99) throw new Error('Vite server did not start');
  }
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  if (browser) await browser.close();
  if (server) server.kill();
});

async function freshPage(t, viewport = { width: 900, height: 900 }) {
  const context = await browser.newContext({ viewport });
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto(origin);
  await page.evaluate(() => { window.testPageIdentity = 'original'; });
  return page;
}

async function add(page, name) {
  await page.getByLabel('What needs to be done?').fill(name);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
}

async function baseline(page) {
  await add(page, 'Walk');
  await add(page, 'Read');
  await page.getByRole('checkbox', { name: 'Sleep' }).check();
  await summary(page, '2 of 5 tasks completed');
}

async function summary(page, text) {
  const element = page.getByText(text, { exact: true });
  await element.waitFor({ state: 'visible' });
  assert.equal(await element.count(), 1);
  assert.equal(await page.evaluate(() => window.testPageIdentity), 'original', 'the page must not reload');
}

async function rows(page) {
  return page.locator('ul.todo-list > li label.todo-label').allTextContents();
}

async function remove(page, name) {
  await page.getByRole('button', { name: `Delete ${name}`, exact: true }).click();
}

test('AC-1: five tasks render the summary above the list', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  const position = await page.evaluate(() => {
    const heading = document.querySelector('#list-heading').getBoundingClientRect();
    const count = document.querySelector('#list-heading + p').getBoundingClientRect();
    const list = document.querySelector('ul.todo-list').getBoundingClientRect();
    return { headingBottom: heading.bottom, countBottom: count.bottom, listTop: list.top };
  });
  assert.ok(position.headingBottom <= position.listTop && position.countBottom <= position.listTop);
  assert.deepEqual(await rows(page), ['Eat', 'Sleep', 'Repeat', 'Walk', 'Read']);
});

test('AC-2: adding an active task updates the total without reloading', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  await add(page, 'Cook');
  await summary(page, '2 of 6 tasks completed');
  assert.deepEqual(await rows(page), ['Eat', 'Sleep', 'Repeat', 'Walk', 'Read', 'Cook']);
});

test('AC-3: toggling a task in both directions updates the completed count', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  const task = page.getByRole('checkbox', { name: 'Repeat' });
  await task.check();
  await summary(page, '3 of 5 tasks completed');
  await task.uncheck();
  await summary(page, '2 of 5 tasks completed');
});

test('AC-4: deleting completed and active tasks restores focus to the list heading', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  await remove(page, 'Eat');
  await summary(page, '1 of 4 tasks completed');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'list-heading');
  assert.deepEqual(await rows(page), ['Sleep', 'Repeat', 'Walk', 'Read']);
  await remove(page, 'Repeat');
  await summary(page, '1 of 3 tasks completed');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'list-heading');
  assert.deepEqual(await rows(page), ['Sleep', 'Walk', 'Read']);
});

test('AC-5: all filter selections retain global counts and show the correct rows', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  for (const [filter, expected] of [
    ['All', ['Eat', 'Sleep', 'Repeat', 'Walk', 'Read']],
    ['Active', ['Repeat', 'Walk', 'Read']],
    ['Completed', ['Eat', 'Sleep']],
    ['All', ['Eat', 'Sleep', 'Repeat', 'Walk', 'Read']],
  ]) {
    const button = page.getByRole('button', { name: `Show ${filter} tasks`, exact: true });
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await rows(page), expected);
    await summary(page, '2 of 5 tasks completed');
  }
});

test('AC-5: summary remains visible when the selected filter matches no tasks', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  await page.getByRole('checkbox', { name: 'Eat', exact: true }).uncheck();
  await page.getByRole('checkbox', { name: 'Sleep' }).uncheck();
  await page.getByRole('button', { name: 'Show Completed tasks', exact: true }).click();
  assert.deepEqual(await rows(page), []);
  await summary(page, '0 of 5 tasks completed');
});

test('AC-6: last completed task uses singular then empty summary remains visible', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  for (const name of ['Sleep', 'Repeat', 'Walk', 'Read']) await remove(page, name);
  await summary(page, '1 of 1 task completed');
  assert.deepEqual(await rows(page), ['Eat']);
  await remove(page, 'Eat');
  await summary(page, '0 of 0 tasks completed');
  assert.deepEqual(await rows(page), []);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'list-heading');
});

test('AC-7: renaming a task leaves both summary counts unchanged', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  await page.getByRole('button', { name: 'Edit Repeat', exact: true }).click();
  await page.getByLabel('New name for Repeat').fill('Revised');
  await page.getByRole('button', { name: 'Save new name for Repeat', exact: true }).click();
  assert.deepEqual(await rows(page), ['Eat', 'Sleep', 'Revised', 'Walk', 'Read']);
  await summary(page, '2 of 5 tasks completed');
});

test('AC-1: existing heading alone labels the list and keeps its semantic level', async (t) => {
  const page = await freshPage(t);
  await baseline(page);
  assert.equal(await page.getByRole('heading', { name: 'TodoMatic', level: 1 }).count(), 1);
  const heading = page.getByRole('heading', { name: '5 tasks remaining', level: 2 });
  assert.equal(await heading.getAttribute('id'), 'list-heading');
  assert.equal(await heading.getAttribute('tabindex'), '-1');
  const list = page.getByRole('list', { name: '5 tasks remaining', exact: true });
  assert.equal(await list.getAttribute('aria-labelledby'), 'list-heading');
  assert.equal(await list.getAttribute('aria-label'), null);
  assert.equal(await page.getByLabel('What needs to be done?').count(), 1);
});

test('AC-1: summary wraps alongside the preserved heading without clipping at narrow width', async (t) => {
  const page = await freshPage(t, { width: 200, height: 900 });
  await baseline(page);
  const bounds = await page.evaluate(() => {
    const heading = document.querySelector('#list-heading').getBoundingClientRect();
    const element = document.querySelector('#list-heading + p');
    const count = element.getBoundingClientRect();
    const parent = element.parentElement.getBoundingClientRect();
    const list = document.querySelector('ul.todo-list').getBoundingClientRect();
    return { headingBottom: heading.bottom, countTop: count.top, countBottom: count.bottom, countLeft: count.left, countRight: count.right, parentLeft: parent.left, parentRight: parent.right, listTop: list.top, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth };
  });
  assert.ok(bounds.countTop >= bounds.headingBottom, 'summary should wrap to the next line');
  assert.ok(bounds.countLeft >= bounds.parentLeft && bounds.countRight <= bounds.parentRight);
  assert.ok(bounds.countBottom <= bounds.listTop);
  assert.ok(bounds.scrollWidth <= bounds.clientWidth, 'summary text should not overflow');
});
