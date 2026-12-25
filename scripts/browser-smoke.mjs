import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {chromium,firefox} from 'playwright';
const engine=process.env.BROWSER_ENGINE||'chromium';if(!['chromium','firefox'].includes(engine))throw Error('Unsupported smoke-test engine.');const browserType=engine==='firefox'?firefox:chromium;
import {zipSync,strToU8} from 'fflate';
const base=resolve('dist'),requests=[],cloudCalls=[];let lastEncryptedRequest=null;
let cloudSnapshot=null,cloudRevision=0;
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.svg':'image/svg+xml','.wasm':'application/wasm'};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/api/cloud'){
   res.setHeader('Content-Type','application/json');
   if(req.method==='GET')return res.end(JSON.stringify({configured:true}));
   let body='';for await(const part of req)body+=part;
   const value=JSON.parse(body);cloudCalls.push(value.action);
   const respond=(obj,status=200)=>{res.statusCode=status;res.end(JSON.stringify(obj));};
   if(value.action==='signin')return respond({accessToken:'synthetic.jwt.fixture'});
   if(req.headers.authorization!=='Bearer synthetic.jwt.fixture')return respond({error:'Sign-in required'},401);
   if(value.action==='signout')return respond({signedOut:true});
   if(value.action==='load')return respond(cloudSnapshot??{revision:null,plans:[],updatedAt:null});
   if(value.revision!==(cloudSnapshot?.revision??null))return respond({error:'Cloud snapshot changed. Reload before saving.'},409);
   if(value.action==='saveEncrypted'){lastEncryptedRequest=value;cloudSnapshot={revision:'revision-'+(++cloudRevision),encrypted:value.encrypted,updatedAt:'2026-12-25T00:00:00.000Z'};return respond(cloudSnapshot);}
   if(value.action==='save'){cloudSnapshot={revision:'revision-'+(++cloudRevision),plans:value.plans,updatedAt:'2026-12-25T00:00:00.000Z'};return respond(cloudSnapshot);}
   if(value.action==='delete'){cloudSnapshot=null;return respond({deleted:true});}
   return respond({error:'Invalid action'},400);
  }
  if(path==='/api/chat'){
   res.setHeader('Content-Type','application/json');
   if(req.method==='GET')return res.end(JSON.stringify({configured:true,provider:'test double'}));
   let body='';for await(const part of req)body+=part;
   requests.push(JSON.parse(body));
   if(requests.at(-1).messages?.at(-1)?.text==='fixture research response')return res.end(JSON.stringify({answer:'Synthetic claim [W9]',sources:[{id:'W1',title:'Fixture source',url:'https://en.wikipedia.org/wiki/Fixture'},{id:'W2',title:'Unsafe fixture',url:'https://example.test/unsafe'}],referenceWarning:'unknown-reference',partial:false}));
   if(requests.at(-1).messages?.at(-1)?.text==='fixture incomplete response')return res.end(JSON.stringify({answer:'Synthetic partial answer',partial:true,sources:[]}));
   if(requests.at(-1).messages?.at(-1)?.text?.includes('Brief JSON: '))return res.end(JSON.stringify({answer:JSON.stringify({diagnosis:'Synthetic diagnosis; cause requires verification.',assumptions:['Sample data only'],questions:['Confirm the baseline.'],alternatives:[{name:'Measure first',benefit:'Evidence',drawback:'Takes time',test:'Record measurements'},{name:'Compare process',benefit:'Identifies differences',drawback:'Limited sample',test:'Compare two samples'}],plan:{objective:'Fixture AI mission outcome',steps:['Measure baseline','Run reversible test','Review result'],metric:'Measured improvement',limitations:['Synthetic proposal only']}})}));
   return res.end(JSON.stringify({answer:'Synthetic answer for browser verification.'}));
  }
  const file=resolve(base,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(base+sep)){res.statusCode=403;return res.end();}
  const content=await readFile(file);res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(content);
 }catch{res.statusCode=404;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser,checks=0;
function pass(name){checks++;console.log('BROWSER PASS:',name);}
function pdfFixture(){
 const stream='BT /F1 12 Tf 50 100 Td (Browser PDF sample) Tj ET';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream'];
 let out='%PDF-1.4\n';const offsets=[0];objects.forEach((object,i)=>{offsets.push(Buffer.byteLength(out));out+=(i+1)+' 0 obj\n'+object+'\nendobj\n';});const xref=Buffer.byteLength(out);out+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return [...Buffer.from(out)];
}
try{
 browser=await browserType.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.type()==='prompt'&&d.message().includes('Type the profile name:')?d.accept('browserprofile'):d.accept());page.setDefaultTimeout(12000);
 await page.goto(url+'/#plan');
 assert.ok(await page.locator('meta[http-equiv="Content-Security-Policy"]').count());
 await page.evaluate(()=>{const s=document.createElement('script');s.textContent='window.__unsafeInlineRan=true';document.head.append(s);});assert.equal(await page.evaluate(()=>window.__unsafeInlineRan),undefined);pass('portable CSP rejects unapproved inline script');await page.locator('#generate').waitFor();assert.equal(await page.locator('#generate-label').textContent(),'Create local plan');pass('portable planner initializes');
 await page.fill('#problem','Browser guest objective');await page.click('#generate');await page.getByRole('button',{name:'Save objective'}).click();
 await page.locator('#objective-list').getByText(/Browser guest objective/).waitFor();assert.equal(requests.length,0);pass('local planning and save do not send AI requests');
 await page.getByLabel('Memory type').selectOption('constraint');await page.getByLabel('Project memory entry').fill('Guest-only constraint');await page.getByRole('button',{name:'Save memory'}).click();
 await page.getByText('CONSTRAINT: Guest-only constraint').waitFor();pass('project-scoped memory persists');
 await page.locator('#objective-search').fill('Guest-only constraint');await page.locator('#objective-list').getByText(/Browser guest objective/).waitFor();pass('search finds saved project memory');
 await page.locator('#objective-search').fill('no-matching-fixture');await page.locator('#objective-list').getByText('No matching objectives').waitFor();pass('search filters unrelated projects');
 await page.locator('#objective-search').fill('');await page.locator('#next-action-queue').getByText(/Browser guest objective/).waitFor();pass('next-action queue shows saved project');
 await page.getByLabel('Project evidence, blockers and actual outcomes').fill('Synthetic evidence');await page.getByRole('button',{name:'Save progress evidence'}).click();await page.getByLabel('Project evidence, blockers and actual outcomes').waitFor();assert.equal(await page.getByLabel('Project evidence, blockers and actual outcomes').inputValue(),'Synthetic evidence');pass('execution evidence save');
 await page.locator('#life-chat-launch').click();await page.locator('#life-chat textarea').fill('Guest-only chat draft');await page.locator('#life-chat-close').click();
 await page.locator('#account').click();await page.locator('#switch').click();await page.fill('#username','browserprofile');await page.fill('#password','testpassword1!');await page.locator('#submit-auth').click();
 await page.waitForFunction(()=>document.querySelector('#identity').textContent==='browserprofile');assert.equal(await page.locator('#objective-list').getByText(/Browser guest objective/).count(),0);assert.equal(await page.locator('#life-chat textarea').inputValue(),'');pass('profile switch isolates guest objectives and clears chat draft');
 await page.locator('.navigation button[data-page="plan"]').first().click();await page.fill('#problem','Private profile objective');await page.click('#generate');await page.getByRole('button',{name:'Save objective'}).click();await page.locator('#objective-list').getByText(/Private profile objective/).waitFor();
 const stored=await page.evaluate(()=>localStorage.getItem('life-portable-v1:browserprofile'));assert.ok(stored&&!stored.includes('Private profile objective'));assert.equal(JSON.parse(stored).version,2);assert.equal(typeof JSON.parse(stored).data,'string');pass('device profile is saved as compact ciphertext');
 await page.locator('#account').click();await page.waitForFunction(()=>document.querySelector('#identity').textContent==='Guest');assert.equal(await page.locator('#objective-list').getByText(/Private profile objective/).count(),0);await page.locator('#objective-list').getByText(/Browser guest objective/).waitFor();pass('sign out restores guest scope');
 await page.locator('#account').click();await page.fill('#username','browserprofile');await page.fill('#password','testpassword1!');await page.locator('#submit-auth').click();await page.locator('#objective-list').getByText(/Private profile objective/).waitFor();pass('encrypted profile reopens successfully');
 await page.locator('.navigation button[data-page="tools"]').click();const lab=page.locator('#decision-lab');await lab.waitFor();
 await lab.getByRole('spinbutton',{name:'Rating for Affordability (0–10; higher is better)'}).nth(0).fill('9');await lab.getByRole('spinbutton',{name:'Rating for Expected benefit (0–10; higher is better)'}).nth(0).fill('8');
 await lab.getByRole('spinbutton',{name:'Rating for Affordability (0–10; higher is better)'}).nth(1).fill('5');await lab.getByRole('spinbutton',{name:'Rating for Expected benefit (0–10; higher is better)'}).nth(1).fill('5');
 await lab.getByRole('button',{name:'Compare alternatives'}).click();await lab.getByText(/Highest weighted score.*Option A/).waitFor();pass('decision lab compares alternatives');
 await lab.getByRole('button',{name:'Use in planner'}).first().click();assert.match(await page.locator('#problem').inputValue(),/Selected alternative: Option A/);pass('decision-to-planner handoff');
 await page.locator('.navigation button[data-page="tools"]').click();
 const scenario=page.locator('#practical-tools');await scenario.getByRole('button',{name:'Calculate scenario'}).click();await scenario.getByText('Estimated operating profit (₹): 3,000',{exact:true}).waitFor();pass('business scenario displays exact profit');
 await scenario.getByLabel('Scenario calculator').selectOption('savings');await scenario.getByRole('button',{name:'Calculate scenario'}).click();await scenario.getByText('Months to target: 12',{exact:true}).waitFor();pass('savings target calculation works');
 await scenario.getByLabel('Scenario calculator').selectOption('study');await scenario.getByRole('button',{name:'Calculate scenario'}).click();await scenario.getByText('Learning hours per topic: 7.2',{exact:true}).waitFor();pass('study time allocation works');
 const evidence=page.locator('#evidence-lab');await evidence.getByLabel('Document evidence text').fill('[Page 1]\nRevenue increased.\n[Page 2]\nProfit declined.');
 await evidence.getByLabel('Evidence question').fill('profit');await evidence.getByRole('button',{name:'Find evidence'}).click();
 await evidence.getByText('E2 · Page 2',{exact:false}).waitFor();await evidence.getByText('Profit declined.',{exact:true}).waitFor();assert.equal(requests.length,0);pass('document evidence lab finds source page without provider requests');
 const word=zipSync({'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Browser Word sample</w:t></w:r></w:p></w:body></w:document>')});
 const excel=zipSync({'xl/worksheets/sheet1.xml':strToU8('<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Browser Excel sample</t></is></c><c r="B1"><v>42</v></c></row></sheetData></worksheet>')});
 const extracted=await page.evaluate(async({pdf,word,excel})=>{
  const {extractDocument}=await import('/document-reader.mjs');
  const result={};
  for(const [name,bytes] of [['sample.pdf',pdf],['sample.docx',word],['sample.xlsx',excel]])result[name]=await extractDocument(new File([new Uint8Array(bytes)],name));
  return result;
 },{pdf:pdfFixture(),word:[...word],excel:[...excel]});
 assert.match(extracted['sample.pdf'],/Browser PDF sample/);pass('PDF text extraction in Chromium');
 assert.match(extracted['sample.docx'],/Browser Word sample/);pass('DOCX text extraction in Chromium');
 assert.match(extracted['sample.xlsx'],/Browser Excel sample/);assert.match(extracted['sample.xlsx'],/42/);pass('XLSX cell extraction in Chromium');
 await page.locator('#life-chat-launch').click();await page.locator('#life-file-input').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Local attachment fixture')});await page.waitForFunction(()=>document.querySelector('#life-chat textarea').value.includes('Local attachment fixture'));assert.equal(requests.length,0);pass('attachment stays local until explicit send');
 await page.locator('#life-chat form button[type=submit]').click();await page.locator('#life-chat-log').getByText('Synthetic answer for browser verification.').waitFor();assert.equal(requests.length,1);assert.match(requests[0].messages.at(-1).text,/Local attachment fixture/);pass('editable attachment sent only on user submit');
 await page.locator('#life-chat textarea').fill('fixture research response');await page.locator('#life-chat form button[type=submit]').click();await page.locator('#life-chat-log').getByText('Reference warning: the answer names sources outside the retrieved list.').waitFor();
 assert.equal(await page.locator('#life-chat-log').getByRole('link',{name:'[W1] Fixture source'}).getAttribute('href'),'https://en.wikipedia.org/wiki/Fixture');assert.equal(await page.locator('#life-chat-log').getByRole('link',{name:/Unsafe fixture/}).count(),0);pass('research response shows validated sources and citation mismatch warning');
 await page.locator('#life-chat textarea').fill('fixture incomplete response');await page.locator('#life-chat form button[type=submit]').click();await page.locator('#life-chat-log').getByText(/Incomplete answer: the model reached its output limit/).waitFor();pass('incomplete AI response is explicitly identified');

 await page.locator('#life-chat-close').click();
 await page.locator('.nav[data-page="settings"]').click();
 const cloud=page.locator('#cloud-backup');
 await cloud.getByRole('button',{name:'Sign in to cloud'}).waitFor();
 assert.equal(cloudCalls.length,0);pass('cloud controls do not upload automatically');
 await cloud.getByLabel('Cloud email').fill('fixture@example.test');await cloud.getByLabel('Cloud password').fill('synthetic-password');await cloud.getByRole('button',{name:'Sign in to cloud'}).click();
 await cloud.getByRole('button',{name:'Load cloud backup'}).waitFor();
 assert.equal(await cloud.getByLabel('Cloud password').inputValue(),'');assert.ok(await cloud.getByRole('button',{name:'Back up current workspace'}).isDisabled());pass('cloud sign-in clears password and requires snapshot load');
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(v=>v.includes('synthetic.jwt.fixture'))),false);pass('cloud token is not stored in localStorage');
 await cloud.getByRole('button',{name:'Load cloud backup'}).click();await cloud.getByText('No cloud backup exists yet.').waitFor();pass('cloud empty snapshot loads explicitly');
 await cloud.getByRole('button',{name:'Back up current workspace'}).click();await cloud.getByText('Cloud backup saved: 1 projects.').waitFor();assert.equal(cloudSnapshot.plans.length,1);assert.match(cloudSnapshot.plans[0].objective,/Private profile objective/);pass('cloud backup sends only active workspace');
 cloudSnapshot={...cloudSnapshot,revision:'external-change',plans:[{...cloudSnapshot.plans[0],objective:'Remote duplicate must not overwrite'},{id:'remote-fixture',objective:'Cloud-only objective',domain:'general',metric:'One result',demo:true,steps:['Test'],done:[]}]};
 await cloud.getByRole('button',{name:'Back up current workspace'}).click();await cloud.getByText('Cloud snapshot changed. Reload before saving.').waitFor();assert.ok(await cloud.getByRole('button',{name:'Back up current workspace'}).isDisabled());pass('cloud conflict requires reload');
 await cloud.getByRole('button',{name:'Load cloud backup'}).click();await cloud.getByText(/Cloud backup loaded: 2 projects/).waitFor();
 await cloud.getByRole('button',{name:'Restore new projects locally'}).click();await cloud.getByText('Restored 1 new projects.').waitFor();pass('cloud restore merges without overwriting duplicate IDs');
 await page.locator('.navigation button[data-page="objectives"]').click();await page.locator('#objective-list').getByText('Cloud-only objective',{exact:true}).waitFor();assert.equal(await page.locator('#objective-list').getByText('Remote duplicate must not overwrite',{exact:true}).count(),0);await page.locator('#objective-list').getByText(/Private profile objective/).waitFor();pass('local objective preserved during cloud restore');
 await page.locator('.nav[data-page="settings"]').click();
 await cloud.getByRole('button',{name:'Review differences and merge'}).click();
 await cloud.getByText(/Conflicting: 1/).waitFor();const choice=cloud.locator('#cloud-merge-preview select');await choice.selectOption('local');const savesBefore=cloudCalls.filter(x=>x==='save').length;
 await cloud.getByRole('button',{name:'Apply reviewed merge locally'}).click();await cloud.getByText(/Merged 2 projects locally/).waitFor();assert.equal(cloudCalls.filter(x=>x==='save').length,savesBefore);pass('reviewed cloud merge preserves local choice without automatic upload');
 await cloud.getByRole('button',{name:'Delete cloud backup'}).click();await cloud.getByText('Cloud backup deleted. Local projects unchanged.').waitFor();assert.equal(cloudSnapshot,null);pass('cloud deletion is independent of local project deletion');
 await cloud.getByRole('button',{name:'Sign out of cloud'}).click();await cloud.getByRole('button',{name:'Sign in to cloud'}).waitFor();pass('cloud sign-out clears UI session');
 const enc=page.locator('#encrypted-backup');await enc.getByLabel('Backup passphrase').fill('fixture-backup-passphrase');
 const downloadPromise=page.waitForEvent('download');await enc.getByRole('button',{name:'Download encrypted backup'}).click();const encryptedFile=await downloadPromise;const path=await encryptedFile.path();const savedBackup=JSON.parse(await readFile(path,'utf8'));
 assert.equal(savedBackup.format,'mokshagna-encrypted-backup-v1');assert.ok(!JSON.stringify(savedBackup).includes('Private profile objective'));assert.equal(await enc.getByLabel('Backup passphrase').inputValue(),'');pass('encrypted backup download contains ciphertext and clears passphrase');
 await enc.getByLabel('Backup passphrase').fill('fixture-backup-passphrase');await enc.locator('input[type=file]').setInputFiles(path);await enc.getByText('No new projects; existing IDs preserved.').waitFor();pass('encrypted restore decrypts successfully and preserves existing IDs');
 await enc.getByLabel('Backup passphrase').fill('wrong-fixture-passphrase');await enc.locator('input[type=file]').setInputFiles(path);await enc.getByText('Incorrect passphrase or damaged backup.').waitFor();pass('incorrect encrypted backup passphrase fails safely');

 await page.locator('.navigation button[data-page="objectives"]').click();
 const privateCard=page.locator('#objective-list .objective-card').filter({hasText:'Private profile objective'});await privateCard.waitFor();
 const measure=privateCard.locator('.outcome-panel');await measure.getByLabel('Measurement unit').fill('minutes');await measure.getByLabel('Baseline value').fill('60');await measure.getByLabel('Target value').fill('30');await measure.getByLabel('Desired direction').selectOption('decrease');await measure.getByRole('button',{name:'Set measurable target'}).click();await measure.getByText('No measurements recorded yet.').waitFor();pass('numeric outcome setup persists');
 await measure.getByLabel('Observed value').fill('45');await measure.getByLabel('Measurement evidence').fill('Synthetic sample');await measure.getByRole('button',{name:'Record measurement'}).click();await measure.getByText(/Measured improvement toward target: 50%/).waitFor();pass('outcome measurement computes actual improvement independently of task completion');
 await privateCard.locator('input[data-step="0"]').check();await privateCard.getByText(/1 of \d+ steps complete/).waitFor();
 const revision=privateCard.locator('.revision-panel');await revision.locator('summary').first().click();const oldSteps=await revision.getByLabel('Revised actions, one per line').inputValue();const first=oldSteps.split('\n')[0];await revision.getByLabel('Revised actions, one per line').fill(first+'\nNew controlled experiment');await revision.getByLabel('Reason for plan revision').fill('New synthetic evidence');await revision.getByRole('button',{name:'Review and apply revision'}).click();await privateCard.getByText('1 of 2 steps complete',{exact:true}).waitFor();await privateCard.locator('.revision-panel summary').first().click();await privateCard.getByText('Prior plans (1)',{exact:true}).waitFor();pass('action revision preserves unchanged completed action and prior plan history');
 await page.locator('.nav[data-page="settings"]').click();
 await cloud.getByLabel('Cloud email').fill('fixture@example.test');await cloud.getByLabel('Cloud password').fill('synthetic-password');await cloud.getByRole('button',{name:'Sign in to cloud'}).click();await cloud.getByRole('button',{name:'Load cloud backup'}).click();await cloud.getByText('No cloud backup exists yet.').waitFor();
 await cloud.getByLabel('Cloud backup passphrase').fill('synthetic-cloud-passphrase');await cloud.getByRole('button',{name:'Save encrypted cloud backup'}).click();await cloud.getByText('Encrypted cloud backup saved. The passphrase was not sent.').waitFor();assert.ok(lastEncryptedRequest.encrypted);assert.equal(Object.hasOwn(lastEncryptedRequest,'plans'),false);assert.ok(!JSON.stringify(lastEncryptedRequest).includes('synthetic-cloud-passphrase'));assert.ok(!JSON.stringify(lastEncryptedRequest).includes('Private profile objective'));pass('cloud encryption uploads only ciphertext, not passphrase or readable projects');
 await cloud.getByRole('button',{name:'Load cloud backup'}).click();await cloud.getByText('Encrypted cloud backup loaded. Unlock locally with your passphrase.').waitFor();assert.ok(await cloud.getByRole('button',{name:'Back up current workspace'}).isDisabled());assert.ok(await cloud.getByRole('button',{name:'Restore new projects locally'}).isDisabled());pass('encrypted cloud snapshot is locked and cannot be silently downgraded');
 await cloud.getByLabel('Cloud backup passphrase').fill('incorrect-cloud-passphrase');await cloud.getByRole('button',{name:'Unlock encrypted cloud backup'}).click();await cloud.getByText('Incorrect passphrase or damaged backup.').waitFor();pass('incorrect encrypted cloud passphrase fails locally');
 await cloud.getByLabel('Cloud backup passphrase').fill('synthetic-cloud-passphrase');await cloud.getByRole('button',{name:'Unlock encrypted cloud backup'}).click();await cloud.getByText(/Encrypted backup unlocked locally: 2 projects/).waitFor();assert.equal(await cloud.getByLabel('Cloud backup passphrase').inputValue(),'');pass('cloud ciphertext decrypts locally and clears passphrase');
 await cloud.getByRole('button',{name:'Delete cloud backup'}).click();await cloud.getByText('Cloud backup deleted. Local projects unchanged.').waitFor();await cloud.getByRole('button',{name:'Sign out of cloud'}).click();await cloud.getByRole('button',{name:'Sign in to cloud'}).waitFor();
 await page.locator('.navigation button[data-page="tools"]').click();const mission=page.locator('#mission-workspace');
 await mission.getByLabel('Goal or intended outcome').fill('Reduce sample order delays');await mission.getByLabel('Success criterion').fill('Median processing time 30 minutes');
 const beforeMission=requests.length;await mission.getByRole('button',{name:'Assess mission locally'}).click();await mission.getByText(/1 of 7 briefing fields provided/).waitFor();assert.equal(requests.length,beforeMission);pass('mission local diagnosis reports missing context without network request');
 await mission.getByRole('button',{name:'Analyze mission with AI'}).click();await mission.getByText('Synthetic diagnosis; cause requires verification.').waitFor();await mission.getByText('Measure first',{exact:true}).waitFor();assert.equal(requests.length,beforeMission+1);pass('mission AI response validates and shows alternative tests');
 await mission.getByRole('button',{name:'Review and save this plan'}).click();await page.locator('#result').getByText('Fixture AI mission outcome',{exact:true}).waitFor();pass('mission proposal transfers to existing planner without automatic save');
 await page.setViewportSize({width:390,height:844});await page.locator('#menu').click();await page.locator('.navigation button[data-page="tools"]').click();await page.locator('#decision-lab').getByRole('button',{name:'Compare alternatives'}).waitFor();pass('mobile navigation reaches decision lab');
 await page.setViewportSize({width:1280,height:800});await page.locator('.navigation button[data-page="home"]').click();
 await page.locator('#quick-problem').fill('First line\nSecond line');assert.equal(await page.locator('#quick-problem').inputValue(),'First line\nSecond line');pass('homepage input preserves multiline prompt content');
 await page.locator('.nav[data-page="settings"]').click();await page.getByRole('button',{name:'Delete current device profile'}).click();
 await page.waitForFunction(()=>document.querySelector('#identity')?.textContent==='Guest');
 assert.equal(await page.evaluate(()=>localStorage.getItem('life-portable-v1:browserprofile')),null);
 await page.locator('.navigation button[data-page="objectives"]').click();await page.locator('#objective-list').getByText(/Browser guest objective/).waitFor();assert.equal(await page.locator('#objective-list').getByText(/Private profile objective/).count(),0);pass('confirmed device deletion removes only its profile and preserves guest projects');
 assert.deepEqual(errors,[]);pass('no uncaught browser errors during smoke checks');console.log('BROWSER CHECKS PASSED:',checks,'ENGINE:',engine);
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
