import {test, expect} from '@playwright/test';

test('bilingual planning search displays evidence and keeps candidates outside drafting', async ({page}) => {
  await page.goto('/ET#runs');
  const panel = page.locator('#run-route-planner');
  await panel.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('status')).toContainText('of 64');
  const search = panel.getByRole('searchbox');
  await search.fill('فرصة المصنع المؤهلة');
  const result = panel.locator('.rp-item');
  await expect(result).toHaveCount(1);
  await result.locator('summary').click();
  await expect(result).toContainText('Hand a qualified opportunity');
  await expect(result).toContainText('New candidate');
  await expect(result).toContainText('sa-recap');
  await expect(result).toContainText('Writing method');
  await expect(result.locator('dd[lang="ar"]')).toHaveAttribute('dir', 'rtl');
  await expect(result.getByRole('button')).toHaveCount(0);
  await expect(result.getByRole('link')).toHaveCount(1);
  const counts = await page.evaluate(() => {
    const studio = window as typeof window & {
      ET_CATALOG: {id: string}[];
      ET_PLANNING_DATA: {routes: {id: string; nearest: string}[]};
    };
    const ids = new Set(studio.ET_CATALOG.map(row => row.id));
    return {
      size: ids.size,
      separate: studio.ET_PLANNING_DATA.routes.every(row => !ids.has(row.id) && ids.has(row.nearest))
    };
  });
  expect(counts).toEqual({size: 181, separate: true});
  await expect(page.locator('#run-current')).toBeHidden();
});

test('S02 compares the unfilled published recap in both languages without editing it', async ({page}) => {
  await page.goto('/ET#runs');
  const panel = page.locator('#run-route-planner');
  await panel.locator(':scope > summary').click();
  await panel.getByRole('searchbox').fill('S02');
  const result = panel.locator('.rp-item');
  await result.locator(':scope > summary').click();
  const preview = result.locator('.rp-preview');
  await expect(preview.locator('dd')).toHaveCount(0);
  await preview.getByText('Compare published template', {exact: true}).click();
  const family = await page.evaluate(() => {
    const studio = window as typeof window & {ET_CATALOG: {
      id: string; subject: string; subjectAr: string; body: string; bodyAr: string
    }[]};
    return studio.ET_CATALOG.find(row => row.id === 'sa-recap')!;
  });
  const en = preview.locator('dd[lang="en"][dir="ltr"]');
  const ar = preview.locator('dd[lang="ar"][dir="rtl"]');
  await expect(en).toHaveCount(2);
  await expect(ar).toHaveCount(2);
  expect(await en.allTextContents()).toEqual([family.subject, family.body]);
  expect(await ar.allTextContents()).toEqual([family.subjectAr, family.bodyAr]);
  await expect(en.last()).toContainText('{{project}}');
  await expect(ar.last()).toContainText('{{owner}}');
  await expect(preview.locator('input, textarea, button, [contenteditable]')).toHaveCount(0);
  await expect(page.locator('#run-current')).toBeHidden();
});

test('planning filters recover from no results and paginate using the keyboard', async ({page}) => {
  await page.goto('/ET#runs');
  const panel = page.locator('#run-route-planner');
  await panel.locator(':scope > summary').click();
  const area = panel.getByLabel('Business area');
  await expect(area.locator('option')).toHaveCount(9);
  await area.selectOption({index: 1});
  await panel.getByLabel('Plan for this route').selectOption('extend');
  await expect(panel.locator('.rp-item').first()).toContainText('Extend existing family');
  await panel.getByRole('searchbox').fill('nonexistentpattern1931');
  await expect(panel.getByRole('status')).toContainText('No planning routes match');
  await panel.getByRole('button', {name: 'Clear filters'}).click();
  await expect(panel.getByRole('searchbox')).toBeFocused();
  await expect(panel.locator('.rp-item')).toHaveCount(8);
  await panel.getByRole('button', {name: 'Show more routes'}).focus();
  await page.keyboard.press('Enter');
  await expect(panel.locator('.rp-item')).toHaveCount(16);
  await expect(panel.locator('.rp-item').nth(8).locator('summary')).toBeFocused();
});

test('new discovery cards resolve from bilingual phrases and show their reviewed neighbors', async ({page}) => {
  await page.goto('/ET#runs');
  const panel = page.locator('#run-route-planner');
  await panel.locator(':scope > summary').click();
  const search = panel.getByRole('searchbox');
  const cases = [
    {phrase: 'two consultants answered', id: 'E01', nearest: 'nq-next-interface-rfi'},
    {phrase: 'ظهر قيد السداد نفسه مرتين', id: 'T01', nearest: 'etx-double-transfer'},
  ];
  for (const example of cases) {
    await search.fill(example.phrase);
    const card = panel.locator('.rp-item');
    await expect(card).toHaveCount(1);
    await card.locator(':scope > summary').click();
    await expect(card).toContainText(example.id);
    await expect(card).toContainText(example.nearest);
    await card.getByText('Compare published template', {exact: true}).click();
    const preview = card.locator('.rp-preview');
    const expected = await page.evaluate(id => {
      const studio = window as typeof window & {
        ET_CATALOG: {id: string; body: string; bodyAr: string}[];
      };
      return studio.ET_CATALOG.find(family => family.id === id)!;
    }, example.nearest);
    await expect(preview.locator('dd[lang="en"]').last()).toHaveText(expected.body);
    await expect(preview.locator('dd[lang="ar"]').last()).toHaveText(expected.bodyAr);
  }
});
