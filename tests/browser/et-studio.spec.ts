import {test, expect, type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test('a writer can choose a drawing request, review it, and copy the edited result', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: {writeText: async (value: string) => { document.body.dataset.copied = value; }},
    });
  });
  await page.goto('/ET');
  await expect(page.locator('#choose-stage')).toBeVisible();
  await page.locator('[data-scenario="ss-drawing"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-step="2"]')).toHaveAttribute('aria-current', 'step');
  await page.locator('[data-field="reference"]').fill('Pilot P-41');
  await page.locator('[data-field="file"]').fill('Drawing D-17 revision B');
  await page.locator('[data-field="item"]').fill('pass counter');
  await page.locator('#review-draft').click();
  await expect(page.locator('#body')).toHaveValue(/Drawing D-17 revision B/);
  await page.locator('#subject').fill('Please approve drawing D-17 revision B');
  await page.locator('#review-stage [data-goto="2"]').click();
  await expect(page.locator('[data-field="reference"]')).toHaveValue('Pilot P-41');
  await page.locator('#review-draft').click();
  await expect(page.locator('#subject')).toHaveValue('Please approve drawing D-17 revision B');
  await page.locator('#copy').click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /Please approve drawing D-17 revision B/);
  await expect(page.locator('body')).toHaveAttribute('data-copied', /pass counter/);
});

test('an unlisted topic supports Arabic and English and keeps the requested action', async ({page}) => {
  for (const [language, topic, action, direction] of [
    ['en', 'Community bakery tasting', 'Please confirm two tasting times.', 'ltr'],
    ['ar', 'تذوّق مخبوزات الحي', 'يرجى تأكيد موعد التذوّق.', 'rtl'],
  ]) {
    await page.goto('/ET');
    await page.locator('#start-own').click();
    await page.locator('#free-topic').fill(topic);
    await page.locator('#free-action').fill(action);
    await page.locator('#language').selectOption(language);
    await page.locator('#review-draft').click();
    await expect(page.locator('#body')).toHaveAttribute('dir', direction);
    await expect(page.locator('#body')).toHaveValue(new RegExp(action));
    await expect(page.locator('#copy')).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
  }
});

type Checkpoint = {
  id: string; at: string; stage: number; substep: string; status: string;
  notes: string; evidence: string; nextAction: string;
};
type Backup = {
  schema: string; schemaVersion: number; runId: string; runName: string;
  prompt: {version: string; text: string}; checkpoints: Checkpoint[]; nextCommand: string;
};

async function exportRun(page: Page): Promise<Backup> {
  const pending = page.waitForEvent('download');
  await page.locator('#run-download').click();
  const path = await (await pending).path();
  if (!path) throw new Error('Run backup download is unavailable');
  return JSON.parse(await readFile(path, 'utf8'));
}

async function importRun(page: Page, backup: unknown) {
  await page.locator('#run-import').setInputFiles({
    name: 'checkpoint.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
}

test('a paused editorial run can be resumed from its own backup on a fresh browser', async ({page, browser}, testInfo) => {
  await page.goto('/ET#runs');
  await expect(page.locator('#run-workspace')).toBeVisible();
  await page.locator('#run-name').fill('Fictional site-readiness batch');
  await page.locator('#run-auto-download').uncheck();
  await page.locator('#run-start').click();
  await page.locator('#run-evidence').fill('Source inventory verified.');
  await page.locator('#run-advance').click();
  await expect(page.locator('#run-stages [aria-current="step"]')).toContainText('2.');
  await page.locator('#run-substep').fill('Map the two outstanding site details');
  await page.locator('#run-notes').fill('Separate utility confirmation from installation dates.');
  await page.locator('#run-evidence').fill('Editorial worksheet, selection 02');
  await page.locator('#run-next').fill('Check the wording of the unanswered utility questions.');
  await page.reload();
  await expect(page.locator('#run-next')).toHaveValue('Check the wording of the unanswered utility questions.');
  await expect(page.locator('#run-evidence')).toHaveValue('Editorial worksheet, selection 02');
  await page.locator('#run-auto-download').uncheck();
  await page.locator('#run-pause').click();
  const saved = await exportRun(page);
  const latest = saved.checkpoints[saved.checkpoints.length - 1];
  expect(saved.schema).toBe('nasaq.et.run');
  expect(saved.prompt.text).toBe(await readFile('email-studio/master-prompt.txt', 'utf8'));
  expect(latest).toMatchObject({stage: 2, status: 'paused', substep: 'Map the two outstanding site details', evidence:'Editorial worksheet, selection 02'});
  expect(saved.nextCommand).toContain(saved.runId);
  await page.reload();
  expect(await exportRun(page)).toEqual(saved);

  const fresh = await browser.newContext({viewport: testInfo.project.use.viewport ?? undefined, acceptDownloads: true});
  try {
    const second = await fresh.newPage();
    await second.goto(page.url());
    await importRun(second, saved);
    await expect(second.locator('#run-next')).toHaveValue(latest.nextAction);
    await expect(second.locator('#run-notes')).toHaveValue(latest.notes);
    expect(await exportRun(second)).toEqual(saved);

    await importRun(second, {...saved, schemaVersion: 999});
    await expect(second.locator('#run-notice')).toContainText(/invalid|unsupported|cannot|could not|version|format/i);
    expect(await exportRun(second)).toEqual(saved);
    await importRun(second, saved);
    await expect(second.locator('#run-picker option')).toHaveCount(1);
    await second.locator('#run-pause').click();
    const resumed = await exportRun(second);
    expect(resumed.runId).toBe(saved.runId);
    expect(resumed.prompt).toEqual(saved.prompt);
    expect(resumed.checkpoints.slice(0, saved.checkpoints.length)).toEqual(saved.checkpoints);
    expect(resumed.checkpoints[resumed.checkpoints.length - 1].status).toBe('active');

    await importRun(second, saved);
    await expect(second.locator('#run-notice')).toContainText('latest saved checkpoint');
    expect((await exportRun(second)).checkpoints).toEqual(resumed.checkpoints);

    const conflicting = structuredClone(saved);
    conflicting.checkpoints[conflicting.checkpoints.length - 1].notes = 'Independent editorial decision';
    await importRun(second, conflicting);
    await expect(second.locator('#run-picker option')).toHaveCount(2);
    expect((await exportRun(second)).runId).not.toBe(saved.runId);
    await second.locator('#run-picker').selectOption(saved.runId);
    await expect(second.locator('#run-notes')).toHaveValue(latest.notes);
  } finally { await fresh.close(); }
});

test('scenario search finds canonical IDs, handles ambiguous requests and preserves the draft on cancellation', async ({page}) => {
  await page.goto('/ET');
  const query=page.locator('#route-query');
  await query.fill('payment');
  await expect(page.locator('#route-results button')).toHaveCount(3);
  await expect(page.locator('#route-status')).toContainText('possible scenarios');
  await expect(page.locator('#choose-stage')).toBeVisible();
  await query.fill('ss-drawing');
  await query.press('Enter');
  await expect(page.locator('[data-route-id="ss-drawing"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#scenario')).toHaveValue('ss-drawing');
  await page.locator('[data-field="reference"]').fill('Example P-41');
  await page.locator('#facts-stage .card-head [data-goto="1"]').click();
  await query.fill('fi-payment');
  page.once('dialog',dialog => dialog.dismiss());
  await page.locator('[data-route-id="fi-payment"]').click();
  await expect(page.locator('#choose-stage')).toBeVisible();
  await page.locator('[data-step="2"]').click();
  await expect(page.locator('[data-field="reference"]')).toHaveValue('Example P-41');
});

test('Arabic search, filters, reset and own-topic fallback keep the requested context', async ({page}) => {
  await page.goto('/ET');
  await page.locator('#route-lang').click();
  await expect(page.locator('#route-finder')).toHaveAttribute('dir','rtl');
  await page.locator('#route-query').fill('سَدَاد الفاتورة');
  await expect(page.locator('[data-route-id="fi-payment"]')).toBeVisible();
  await page.locator('#route-narrow summary').click();
  await page.locator('#route-pack').selectOption('Finance and billing');
  await page.locator('#route-topic').selectOption('Payment follow-up');
  await page.locator('#route-model').selectOption('Follow-up');
  await expect(page.locator('#route-results button')).toHaveCount(1);
  await page.locator('#route-reset').click();
  await expect(page.locator('#route-query')).toBeFocused();
  await expect(page.locator('#route-results button')).toHaveCount(0);
  await expect(page.locator('#route-pack')).toHaveValue('');
  await page.locator('#route-query').fill('تذوق المشمش');
  await expect(page.locator('#route-status')).toContainText('لا توجد نتائج');
  await page.locator('#route-own').click();
  await expect(page.locator('#free-topic')).toHaveValue('تذوق المشمش');
  await expect(page.locator('#language')).toHaveValue('ar');
});
