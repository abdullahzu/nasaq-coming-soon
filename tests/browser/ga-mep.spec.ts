import {test, expect} from '@playwright/test'

const campaigns = [
  {lang:'en', path:'/GA-MEP', alternate:'/ar/GA-MEP', dir:'ltr'},
  {lang:'ar', path:'/ar/GA-MEP', alternate:'/GA-MEP', dir:'rtl'},
]

for (const campaign of campaigns) {
  test('GA and MEP drawings and campaign links work in ' + campaign.lang, async ({page}, testInfo) => {
    await page.goto(campaign.path + '?utm_source=partner&utm_medium=referral&utm_campaign=ga_mep')
    await expect(page.locator('html')).toHaveAttribute('dir', campaign.dir)
    const photo = page.locator('.gm-hero-photo img')
    await expect(photo).toBeVisible()
    await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    expect(await photo.getAttribute('src')).toBe('/ga-mep-media/hero.webp')
    await page.screenshot({path: testInfo.outputPath('kitchen-' + campaign.lang + '.png'), scale: 'css'})
    const enquiryPath = '/' + campaign.lang + '?intent=ga-mep&utm_source=partner&utm_medium=referral&utm_campaign=ga_mep#contact'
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
    const trigger = page.locator('#gm-panel-services .gm-drawing-link')
    await trigger.click()
    const viewer = page.getByRole('dialog')
    await expect(viewer).toBeVisible()
    await viewer.getByRole('button', {name: campaign.lang === 'en' ? 'Zoom in' : 'تكبير الرسم'}).click()
    await expect(viewer.locator('.gm-viewer-viewport')).toHaveAttribute('data-zoomed','true')
    await viewer.getByRole('button', {name: campaign.lang === 'en' ? 'Close' : 'إغلاق'}).click()
    await expect(viewer).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(page.locator('.gm-language')).toHaveAttribute('href', campaign.alternate + '?utm_source=partner&utm_medium=referral&utm_campaign=ga_mep&sheet=services#drawing')
    await page.locator('.gm-language').click()
    await expect(page.locator('#gm-services')).toBeChecked()
    await page.locator('.gm-language').click()
    await expect(page.locator('#gm-services')).toBeChecked()
    await expect(page.locator('.gm-brief-actions a').first()).toHaveAttribute('href', enquiryPath)
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    expect(fits).toBeTruthy()
    await page.locator('.gm-brief-actions a').first().click()
    await expect(page.locator('form.enquiry-form .interest-note')).toContainText(
      campaign.lang === 'en' ? 'MEP coordination' : 'تنسيق التوصيلات'
    )
    let submitted: Record<string, string> | undefined
    await page.route('**/api/contact', async route => {
      submitted = route.request().postDataJSON()
      await route.fulfill({json:{success:true}})
    })
    await page.locator('#name').fill('QA Example')
    await page.locator('#projectType').selectOption('restaurant')
    await page.locator('#enquiry-contact').fill('qa@example.test')
    await page.locator('#note').fill('Internal browser test; no delivery.')
    await page.locator('form.enquiry-form button[type=submit]').click()
    await expect.poll(() => submitted).toMatchObject({
      language: campaign.lang, intent:'ga-mep', utm_source:'partner', utm_medium:'referral', utm_campaign:'ga_mep'
    })

  })
}
