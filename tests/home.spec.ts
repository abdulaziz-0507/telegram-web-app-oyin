import {test,expect,type Page,type TestInfo} from '@playwright/test'
import type {AppData,Room,GameResult} from '../src/domain/model'
import {demoUser} from '../src/domain/model'
async function capture(page:Page,info:TestInfo,label:string){
 await expect(page.locator('[data-route-surface]')).toHaveCSS('opacity','1')
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode().catch(()=>undefined)))})
 const jpeg=await page.screenshot({path:info.outputPath(label+'.jpg'),type:'jpeg',quality:42,animations:'disabled',scale:'css',fullPage:true})
 if(process.env.BIZBIR_VISUAL_LOG==='1'){
  const chunks=jpeg.toString('base64').match(/.{1,3000}/g)??[]
  chunks.forEach((part,i)=>console.log('BIZBIR_VISUAL|'+label+'|'+i+'|'+chunks.length+'|'+part))
 }
}
test('new Home is compact and honest across widths',async({page},info)=>{
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:720})
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'Boshlash uchun o‘yinlar'})).toBeVisible()
  await expect(page.locator('.home-game-card')).toHaveCount(4)
  await expect(page.getByRole('heading',{name:'Davom etayotgan o‘yin'})).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'Oxirgi natijalar'})).toHaveCount(0)
  await expect(page.locator('.home-game-grid')).not.toContainText(/\d+ o‘yinchi|\d+ daq/)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  if(width!==390)await capture(page,info,'home-new-'+width)
 }
})
test('returning Home renders latest local room and real stored demo history',async({page},info)=>{
 const room=(id:string,status:Room['status']):Room=>({id,status,gameId:'imposter',hostId:demoUser.id,playerLimit:4,participants:[demoUser,{id:'demo-2',name:'Demo 2',ready:true,connected:true},{id:'demo-3',name:'Demo 3',ready:true,connected:true}]})
 const result=(id:string,gameId:GameResult['gameId'],completedAt:string,outcome:GameResult['outcome']):GameResult=>({id,sessionId:id,gameId,completedAt,demo:true,mode:'friends',outcome})
 const fixture:AppData={rooms:[room('old-room','waiting'),room('recent-room','waiting'),room('closed-room','cancelled')],sessions:[],results:[result('old-result','alias','2026-12-17T00:00:00Z','loss'),result('new-result','imposter','2026-12-18T00:00:00Z','win')],preferences:{reducedMotion:false,sound:true}}
 await page.addInitScript(data=>localStorage.setItem('bizbir:prototype:v1',JSON.stringify(data)),fixture)
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'Davom etayotgan o‘yin'})).toBeVisible()
 await expect(page.locator('.home-room-card')).toHaveAttribute('href','/room/recent-room')
 await expect(page.locator('.home-room-card')).toContainText('3/4 o‘yinchi')
 await expect(page.locator('.home-room-card')).toContainText('Lokal xona')
 await expect(page.locator('.home-result-row')).toHaveCount(2)
 await expect(page.locator('.home-result-row').first()).toHaveAttribute('href','/result/new-result')
 await expect(page.locator('.home-result-row').first()).toContainText('Demo natija')
 await expect(page.getByRole('heading',{name:'Boshlash uchun o‘yinlar'})).toBeVisible()
 await capture(page,info,'home-returning-demo')
 await page.locator('.home-room-card').click()
 await expect(page.getByRole('heading',{name:'O‘yin xonasi'})).toBeVisible()
})
