import { test, expect, type Page, type TestInfo } from '@playwright/test'

async function capture(page: Page, info: TestInfo, label: string) {
  await page.locator('main').waitFor()
  await expect(page.locator('[data-route-surface]')).toHaveCSS('opacity','1')
  if(await page.locator('.sheet-panel').count()){
    await expect(page.locator('.sheet-panel')).toHaveCSS('opacity','1')
    await page.waitForFunction(()=>{const el=document.querySelector('.sheet-panel');if(!el)return true;const t=getComputedStyle(el).transform;return t==='none'||Math.abs(new DOMMatrix(t).m42)<.5})
  }
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined))) })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  const jpeg = await page.screenshot({ path: info.outputPath(label + '.jpg'), type: 'jpeg', quality: 42, animations: 'disabled', scale: 'css' })
  if (process.env.BIZBIR_VISUAL_LOG === '1') {
    const base64 = jpeg.toString('base64')
    const parts = base64.match(/.{1,3000}/g) ?? []
    parts.forEach((part, i) => console.log('BIZBIR_VISUAL|' + label + '|' + i + '|' + parts.length + '|' + part))
  }
}
test('mobile reference flow captures all key screens', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.getByRole('heading', {name:'Bosh sahifa'})).toBeVisible()
  await capture(page, info, '01-home')
  await page.getByRole('button', {name:'O‘yinni boshlash'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await capture(page, info, '02-mode')
  await page.getByRole('dialog').getByRole('button',{name:/Do‘stlar bilan/}).click()
  await expect(page.getByRole('heading',{name:'O‘yin tanlang'})).toBeVisible()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await capture(page, info, '03-context-catalog')
  await page.getByRole('link',{name:/Imposter/}).last().click()
  await expect(page.getByRole('heading',{name:'O‘yin haqida'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'O‘yin haqida'})).toBeInViewport()
  await expect(page.getByRole('link',{name:'O‘yinni boshlash'})).toBeInViewport()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await capture(page, info, '04-details')
  await page.getByRole('link',{name:'O‘yinni boshlash'}).click()
  await expect(page.getByRole('heading',{name:'Xona sozlamalari'})).toBeVisible()
  await capture(page, info, '05-room-settings')
  await page.getByRole('button',{name:'Xona yaratish'}).click()
  await expect(page.getByRole('heading',{name:'O‘yin xonasi'})).toBeVisible()
  await capture(page, info, '06-lobby')
  await page.getByRole('link',{name:'Orqaga'}).click()
  await expect(page.getByRole('heading',{name:'Bosh sahifa',exact:true})).toBeVisible()
  await page.getByRole('navigation').getByRole('link',{name:'O‘yinlar'}).click()
  await expect(page.getByRole('heading',{name:'O‘yinlar',exact:true})).toBeVisible()
  await capture(page, info, '07-browse')
  await page.getByRole('navigation').getByRole('link',{name:'Profil'}).click()
  await expect(page.getByRole('heading',{name:'Profil'})).toBeVisible()
  await capture(page, info, '08-profile')
  await page.getByRole('navigation').getByRole('link',{name:'Reyting'}).click()
  await expect(page.getByRole('heading',{name:'Reyting'})).toBeVisible()
  await capture(page, info, '09-rank')
})
