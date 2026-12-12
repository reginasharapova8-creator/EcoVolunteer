import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const b=await chromium.launch({channel:'chrome'})
try{
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[375,812,'no-preference'],[390,844,'reduce']]){
const page=await b.newPage({viewport:{width,height},reducedMotion,serviceWorkers:'block'})
let calls=0
await page.route('**/api/volunteer',async route=>{
 calls++
 await route.fulfill({status:calls===1?502:200,json:{ok:calls===2}})
})
await page.goto('http://127.0.0.1:3000/#join',{waitUntil:'domcontentloaded'})
await page.locator('#name').fill('Тест')
await page.locator('#contact').fill('@example_user')
await page.getByRole('checkbox').check()
const send=page.locator('form button')
await send.click()
await page.getByText('Доставка не подтверждена.',{exact:false}).waitFor()
assert.equal(await page.locator('.receipt').count(),0)
await page.evaluate(()=>document.fonts.ready)
await send.click()
const status=page.getByRole('status')
await page.locator('.receipt').waitFor()
assert.equal(calls,2)
assert.match(await status.innerText(),/Заявка отправлена/)
const count=await status.evaluate(el=>{const anim=el.getAnimations({subtree:true});for(const a of anim){a.pause();a.currentTime=1020}return anim.length})
console.log(width,count)
assert.equal(count>0,reducedMotion!=='reduce')
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
const shot=await page.screenshot({path:'docs/celebration'+width+'.png'})
await sharp(shot).resize(Math.min(width,1050)).png().toFile('.render/celebration'+width+'.png')
await status.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()))
assert.equal(await page.locator('.receipt').isVisible(),true)
await page.close()
}
}finally{await b.close()}
