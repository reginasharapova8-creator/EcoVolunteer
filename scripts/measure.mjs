import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 await page.addInitScript(()=>{
 window.stats={lcp:0,cls:0,interaction:0}
 new PerformanceObserver(list=>{for(const e of list.getEntries())window.stats.lcp=Math.round(e.startTime)}).observe({type:'largest-contentful-paint',buffered:true})
 new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.stats.cls+=e.value}).observe({type:'layout-shift',buffered:true})
 new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.interactionId)window.stats.interaction=Math.max(window.stats.interaction,e.duration)}).observe({type:'event',durationThreshold:16})
 })
 const res=await page.goto(process.env.BASE||'http://127.0.0.1:3000')
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(1300)
 await page.locator('.scene').press('Enter')
 await page.waitForTimeout(700)
 console.log(res.status(),await page.title(),await page.evaluate(()=>window.stats))
}finally{await browser.close()}
