import {test, expect} from '@playwright/test'

const campaigns = [
  {lang:'en', path:'/GA-MEP', alternate:'/ar/GA-MEP', dir:'ltr'},
  {lang:'ar', path:'/ar/GA-MEP', alternate:'/GA-MEP', dir:'rtl'},
]

for (const campaign of campaigns) {
  test('GA and MEP drawings and campaign links work in ' + campaign.lang, async ({page}) => {
    await page.goto(campaign.path + '?utm_source=partner&utm_medium=referral')
    await expect(page.locator('html')).toHaveAttribute('dir', campaign.dir)
    const enquiryPath = '/' + campaign.lang + '?intent=ga-mep&utm_source=partner&utm_medium=referral#contact'
    await expect(page.locator('.gm-hero-copy .gm-button')).toHaveAttribute('href', enquiryPath)
    const guide = await page.request.get(await page.locator('.gm-hero-copy a[download]').getAttribute('href') as string)
    expect(guide.ok()).toBeTruthy()
    expect((await guide.body()).subarray(0, 5).toString()).toBe('%PDF-')
    const figure = page.locator('#gm-panel-flow')
    await expect(figure).toBeVisible()
    for (const layer of ['equipment', 'services']) {
      await page.locator('label[for="gm-' + layer + '"]').click()
      const panel = page.locator('#gm-panel-' + layer)
      await expect(panel).toBeVisible()
      await expect(figure).toBeHidden()
      await expect(panel.locator('img')).toHaveAttribute('src', '/ga-mep-media/' + layer + '-' + campaign.lang + '.svg')
    }
    await expect(page.locator('.gm-language')).toHaveAttribute('href', campaign.alternate + '?utm_source=partner&utm_medium=referral')
    await expect(page.locator('.gm-brief-actions a').first()).toHaveAttribute('href', enquiryPath)
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    expect(fits).toBeTruthy()
    await page.locator('.gm-brief-actions a').first().click()
    await expect(page.locator('form.enquiry-form .interest-note')).toContainText(
      campaign.lang === 'en' ? 'MEP coordination' : 'تنسيق التوصيلات'
    )
  })
}
