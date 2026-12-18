import { test, expect } from '@playwright/test'

test('semantic design tokens keep reference contrast and touch geometry',async({page},info)=>{
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:720})
  await page.goto('/')
  const root=page.locator('html')
  const contract=await root.evaluate(el=>{
   const s=getComputedStyle(el)
   const token=(name:string)=>s.getPropertyValue(name).trim()
   const luma=(hex:string)=>{
    const nums=hex.slice(1).match(/.{2}/g)?.map(x=>parseInt(x,16)/255)??[]
    if(nums.length!==3) throw new Error('Invalid hex token '+hex)
    const [r,g,b]=nums.map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
   }
   const ratio=(a:string,b:string)=>{const x=luma(token(a)),y=luma(token(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
   return {
    canvas:token('--color-bg-canvas'), surface:token('--color-surface-base'), raised:token('--color-surface-raised'),
    primary:ratio('--color-text-primary','--color-bg-canvas'),
    secondary:ratio('--color-text-secondary','--color-surface-raised'),
    action:ratio('--color-action-ink','--color-action-primary'),
    focus:ratio('--color-text-primary','--color-surface-raised'),
    minTarget:parseFloat(token('--target-min')),
   }
  })
  expect(contract.canvas).toBe('#0a0a0c')
  expect(contract.surface).toBe('#141417')
  expect(contract.raised).toBe('#1d1d22')
  expect(contract.primary).toBeGreaterThanOrEqual(4.5)
  expect(contract.secondary).toBeGreaterThanOrEqual(4.5)
  expect(contract.action).toBeGreaterThanOrEqual(4.5)
  expect(contract.focus).toBeGreaterThanOrEqual(3)
  expect(contract.minTarget).toBe(44)
  const start=page.getByRole('button',{name:'O‘yinni boshlash'})
  await expect(start).toBeVisible()
  const box=await start.boundingBox()
  expect(box!.height).toBeGreaterThanOrEqual(contract.minTarget)
  const tabs=page.getByRole('navigation').locator('.tab')
  for(const tab of await tabs.all()) {
   const b=await tab.boundingBox()
   expect(b!.width).toBeGreaterThanOrEqual(contract.minTarget)
   expect(b!.height).toBeGreaterThanOrEqual(contract.minTarget)
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await expect(page.locator('[data-route-surface]')).toHaveCSS('opacity','1')
  await page.screenshot({path:info.outputPath('foundations-'+width+'.png'),animations:'disabled'})
 }
})
