import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => console.log('pageerror:', e.message.slice(0, 200)))
page.on('console', (m) => m.type() === 'error' && console.log('console.error:', m.text().slice(0, 200)))
await page.goto('http://localhost:5190/?group=AppStore-iPhone69', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
await page.screenshot({ path: '/tmp/ui-1.png' })
await page.getByRole('combobox', { name: 'Locale' }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: '/tmp/ui-2.png' })
await page.keyboard.press('Escape')
await page.getByRole('combobox', { name: 'Locale' }).click()
await page.getByRole('option', { name: 'ko' }).click()
await page.getByRole('button', { name: 'Zoom out' }).click()
await page.getByRole('button', { name: 'Guides' }).click()
await page.waitForTimeout(500)
console.log('url:', page.url())
await page.screenshot({ path: '/tmp/ui-3.png' })
await page.reload({ waitUntil: 'networkidle' })
console.log(
  'locale after reload:',
  await page.getByRole('combobox', { name: 'Locale' }).innerText(),
  'guides pressed:',
  await page.getByRole('button', { name: 'Guides' }).getAttribute('aria-pressed'),
)
await browser.close()
