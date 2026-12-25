import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url='http://127.0.0.1:8787';
let browser;
try{
 browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 const external=[],errors=[],posts=[];
 await ctx.route('**/*',route=>{const request=route.request();if(!request.url().startsWith(url+'/')){external.push(request.url());return route.abort();}if(request.method()==='POST')posts.push(request.url());return route.continue();});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(15000);
 await page.goto(url+'/#plan');await page.locator('#generate').waitFor();
 assert.equal(await page.locator('#generate-label').textContent(),'Create local plan');
 await page.fill('#problem','Worker runtime test objective');await page.click('#generate');await page.getByRole('button',{name:'Save objective'}).click();
 await page.locator('#objective-list').getByText(/Worker runtime test objective/).waitFor();console.log('WORKER BROWSER PASS: local planning and persistence through real Worker assets');
 await page.reload();await page.locator('#objective-list').getByText(/Worker runtime test objective/).waitFor();
 console.log('WORKER BROWSER PASS: objective survives reload');
 await page.getByLabel('Memory type').selectOption('constraint');await page.getByLabel('Project memory entry').fill('Runtime fixture constraint');await page.getByRole('button',{name:'Save memory'}).click();await page.getByText('CONSTRAINT: Runtime fixture constraint').waitFor();
 console.log('WORKER BROWSER PASS: project-scoped memory');
 const extracted=await page.evaluate(async()=>{const mod=await import('/document-reader.mjs');return await mod.extractDocument(new File(['Local evidence sample'],'sample.txt',{type:'text/plain'}));});
 assert.match(extracted,/Local evidence sample/);console.log('WORKER BROWSER PASS: local document extraction with real Worker assets');
 await page.locator('.nav[data-page="settings"]').click();await page.locator('#cloud-backup').getByText(/Cloud backup is not configured/).waitFor();
 console.log('WORKER BROWSER PASS: unavailable live services degrade safely');
 assert.deepEqual(posts,[]);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log('WORKER BROWSER PASS: no background uploads, third-party requests or uncaught errors');
}finally{await browser?.close();}
