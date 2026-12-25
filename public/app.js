import {cleanOutcome,outcomeSummary,appendMeasurement,reviseProjectSteps} from '/src/outcome-engine.mjs';
import {missionReadiness,missionPrompt,parseMissionAnalysis,localMissionPlan} from '/src/mission-engine.mjs';
import {encryptBackup,decryptBackup,cleanEncryptedEnvelope} from '/src/encrypted-backup.mjs';
import {objectiveSearch,nextActionQueue} from '/src/practical-tools.mjs';
import {compareWorkspaces,mergeWorkspaces} from '/src/workspace-merge.mjs';
import {validProject,cleanProject,cleanProjects,importBackup,projectContext} from '/src/project-data.mjs';
import {assessProgress} from '/src/progress-engine.mjs';
const $=id=>document.getElementById(id);
const icons={home:'<path d="m3 10 9-7 9 7v10H4V10"/><path d="M9 20v-7h6v7"/>',spark:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',moon:'<path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>',plus:'<path d="M12 5v14M5 12h14"/>','arrow-up-right':'<path d="M6 18 18 6M7 6h11v11"/>','arrow-right':'<path d="M4 12h15m-6-6 6 6-6 6"/>',shield:'<path d="M12 3 4 6v6c0 4 3.5 7 8 9 4.5-2 8-5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',check:'<path d="m5 12 4 4L19 6"/>',chart:'<path d="M4 19h16M6 15l4-5 4 3 5-7"/><path d="M15 6h4v4"/>',business:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v3h4v-3"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18m-6 4h6v4h-6a2 2 0 0 1 0-4Z"/>',shirt:'<path d="m8 4-6 4 3 5 3-2v10h8V11l3 2 3-5-6-4c-1 3-7 3-8 0Z"/>',food:'<path d="M4 3v7c0 2 1 3 3 3V3m3 0v7c0 2-1 3-3 3v8M17 3c-3 3-4 6-4 10h4v8M17 3v10"/>',learn:'<path d="m2 8 10-5 10 5-10 5L2 8Zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>',career:'<path d="M4 19h16M6 16V9m6 7V4m6 12v-5"/>',bag:'<path d="M5 8h14l2 13H3L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/>'};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name]??icons.spark}</svg>`;
function paintIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=svg(el.dataset.icon);});}
const domains=[{id:'business',name:'Business',desc:'Build smarter. Grow sustainably.',icon:'business',color:'mint',sample:'I want to understand why a fictional clothing business earns less profit even when sales increase.'},{id:'finance',name:'Money',desc:'Make better everyday decisions.',icon:'wallet',color:'gold',sample:'Create a monthly budget for a fictional income of ₹30,000.'},{id:'fashion',name:'Style',desc:'Find your personal expression.',icon:'shirt',color:'purple',sample:'Plan three smart-casual outfits using clothes I already own.'},{id:'food',name:'Food',desc:'Plan meals with what you have.',icon:'food',color:'pink',sample:'Plan affordable meals using rice, dal, vegetables and eggs.'},{id:'learning',name:'Learning',desc:'Understand more. Remember more.',icon:'learn',color:'blue',sample:'Build a study plan for understanding binary search independently.'},{id:'career',name:'Career',desc:'Turn skills into opportunities.',icon:'career',color:'blue',sample:'Develop practical business analysis skills through a simulated workplace task.'},{id:'consumer',name:'Consumer',desc:'Navigate purchases and refunds.',icon:'bag',color:'gold',sample:'Organise a fictional warranty request for defective headphones.'}];
const domainName=id=>domains.find(d=>d.id===id)?.name??'Everyday life';
const storageKey='life-ai-objectives-v1';const themeKey='life-ai-theme';
let objectives=[], filter='all', deleting=null, toastTimer, liveAvailable=false;
const validSaved=validProject;
try{const stored=JSON.parse(localStorage.getItem(storageKey)??'[]');if(Array.isArray(stored))objectives=stored.filter(validSaved).map(cleanProject).slice(0,100);const theme=localStorage.getItem(themeKey);if(theme==='light'||theme==='dark')document.documentElement.dataset.theme=theme;}catch{objectives=[];}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function icon(name,cls=''){const e=el('span',cls);e.dataset.icon=name;e.innerHTML=svg(name);return e;}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
const portable = typeof portableBackend==='function' ? portableBackend() : null;
const account = portable ? {} : await fetch("/api/account/session",{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>({offline:true}));
if(account.offline){document.body.textContent="Connection interrupted. Reload to reconnect to your workspace.";throw Error("Session unavailable")}
if(account.name){
  objectives = account.plans.filter(validSaved).map(cleanProject);
  $('account').textContent='Sign out';
  $('identity').textContent=account.name;
  $('storage-note').textContent='Local account';
}
const channel = portable || !window.BroadcastChannel ? {postMessage(){}} : new BroadcastChannel('life-account');
channel.onmessage=()=>location.reload();
let registering=false,authBusy=false;
$('account').onclick=async()=>{
  if(saving||authBusy){toast('Finish the current workspace operation first.');return;}
  if(!account.name)return $('auth').showModal();
  authBusy=true;
  try{
    window.dispatchEvent(new Event('life-workspace-change'));
    await api('/api/account/logout',{});
    channel.postMessage('logout');
    location.reload();
  }catch{toast('Unable to sign out. Try again.')}finally{authBusy=false;}
};
$('dismiss').onclick=()=>$('auth').close();
$('auth').onclose=()=>{$('credentials').reset();$('auth-error').textContent=''};
$('switch').onclick=()=>{
  registering=!registering;
  $('auth-title').textContent=registering?'Create account':'Welcome back';
  $('submit-auth').textContent=registering?'Create account':'Sign in';
  $('switch').textContent=registering?'Already registered? Sign in':'Create a local account';
  $('password').autocomplete=registering?'new-password':'current-password';
  $('auth-error').textContent='';
};
$('credentials').onsubmit=async e=>{
  e.preventDefault();
  if(saving||authBusy){toast('Finish the current workspace operation first.');return;}
  authBusy=true;$('submit-auth').disabled=true;
  try{
    const session=await api('/api/account/'+(registering?'register':'login'),{name:$('username').value,password:$('password').value});
    if(portable){
      window.dispatchEvent(new Event('life-workspace-change'));
      $('objective-search').value='';
      $('quick-problem').value='';$('problem').value='';$('home-ai-answer')?.remove();resetPreview();
      Object.assign(account,session);
      objectives=account.plans.filter(validSaved).map(cleanProject);
      $('auth').close();
      $('identity').textContent=account.name;
      $('storage-note').textContent='Device profile';
      $('account').textContent='Sign out';
      filter='all';
      renderObjectives();
      renderCounts();
      navigate('objectives');
      return;
    }
    channel.postMessage('login');
    location.reload();
  }catch(err){$('auth-error').textContent=err.message}
  finally{authBusy=false;$('password').value='';$('submit-auth').disabled=false}
};
let saving=false;
async function persist(next){
  if(saving||authBusy){toast('A workspace operation is in progress. Try again shortly.');return false;}
  saving=true;
  try{
    next=cleanProjects(next);
    if(account.name){
      const saved=await api('/api/account/save',{name:account.name,plans:next,rev:account.rev});
      account.rev=saved.rev;
    }else localStorage.setItem(storageKey,JSON.stringify(next));
    objectives=next;
    renderObjectives();
    renderCounts();
    return true;
  }catch{toast('Save failed. Reload to check your session and latest plans.');return false;}
  finally{saving=false}
}
function updateTheme(){const dark=document.documentElement.dataset.theme==='dark';$('theme').setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');$('theme').querySelector('[data-icon]').innerHTML=svg(dark?'sun':'moon');}
function toggleTheme(){document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(themeKey,document.documentElement.dataset.theme);}catch{}updateTheme();}
$('theme').addEventListener('click',toggleTheme);$('settings-theme').addEventListener('click',toggleTheme);
const mobileQuery=matchMedia('(max-width: 760px)');
function syncMenuAccessibility(){const open=$('sidebar').classList.contains('open');$('sidebar').inert=mobileQuery.matches&&!open;$('main').inert=mobileQuery.matches&&open;}
function closeMenu(){ $('sidebar').classList.remove('open');$('backdrop').hidden=true;$('menu').setAttribute('aria-expanded','false');syncMenuAccessibility(); }
mobileQuery.addEventListener('change',closeMenu);
$('menu').addEventListener('click',()=>{const open=$('sidebar').classList.toggle('open');$('backdrop').hidden=!open;$('menu').setAttribute('aria-expanded',String(open));syncMenuAccessibility();if(open)$('sidebar').querySelector('button').focus();});$('backdrop').addEventListener('click',()=>{closeMenu();$('menu').focus();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar').classList.contains('open')){closeMenu();$('menu').focus();}});
const pages={home:"Overview",plan:"Planner",objectives:"Objectives",tools:"Tools",settings:"Settings"};
function navigate(page,domain,focus=true){if(!Object.hasOwn(pages,page))page='home';if(domain&&domains.some(d=>d.id===domain)&&domain!==$('domain').value){
  $('domain').value=domain;
  resetPreview();
}document.querySelectorAll('.page').forEach(s=>{const active=s.id===`page-${page}`;s.hidden=!active;s.classList.toggle('active-page',active);});document.querySelectorAll('.nav').forEach(b=>{const active=b.dataset.page===page && (!b.dataset.domain || (domain&&b.dataset.domain===domain)) && !(b.dataset.page==='plan'&&!b.dataset.domain&&domain);b.classList.toggle('active',Boolean(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});$('crumb').textContent=pages[page];closeMenu();window.scrollTo({top:0,behavior:'instant'});if(focus){const heading=document.querySelector(`#page-${page} h1`);heading.tabIndex=-1;heading.focus({preventScroll:true});}if(location.hash!==`#${page}`)history.replaceState(null,'',`#${page}`);}
function buildDomains(){const general=new Option('Everyday life','general');$('domain').append(general);for(const d of domains){$('domain').append(new Option(d.name,d.id));const b=el('button','nav');b.dataset.page='plan';b.dataset.domain=d.id;b.append(icon(d.icon),document.createTextNode(d.name));$('domain-nav').append(b);const card=el('button','space-card');card.dataset.page='plan';card.dataset.domain=d.id;card.append(icon(d.icon,`card-icon ${d.color}`),icon('arrow-up-right','card-arrow'),el('h3','',d.name),el('p','',d.desc));$('space-grid').append(card);}}
function renderActionQueue(){const root=$('next-action-queue');root.replaceChildren(el('h3','','Next actions'));const queue=nextActionQueue(objectives);if(!queue.length){root.append(el('p','','No unfinished actions. Review the success metrics of completed projects.'));return;}for(const item of queue.slice(0,8)){const p=el('p','',item.objective+' — '+item.action);root.append(p);}if(queue.length>8)root.append(el('p','','Showing 8 of '+queue.length+' projects. Use search to find more.'));}
$('objective-search').addEventListener('input',renderObjectives);
function renderCounts(){const total=objectives.reduce((n,o)=>n+o.steps.length,0);const done=objectives.reduce((n,o)=>n+new Set(o.done).size,0);const pct=total?Math.round(done/total*100):0;$('nav-count').textContent=objectives.length;$('home-count').textContent=objectives.length;$('home-steps').replaceChildren(document.createTextNode(String(done)),el('span','',`/${total}`));$('home-percent').textContent=`${pct}%`;$('home-progress').value=pct;$('home-progress').textContent=`${pct}%`;$('objective-total').textContent=`${objectives.length} OBJECTIVE${objectives.length===1?'':'S'}`;}
function renderObjectives(){const list=$('objective-list');list.replaceChildren();renderActionQueue();const shown=objectiveSearch(objectives,$('objective-search').value).filter(o=>filter==='all'||(filter==='done'?new Set(o.done).size===o.steps.length:new Set(o.done).size<o.steps.length));if(!shown.length){const empty=el('article','panel objective-empty');empty.append(el('h2','',objectives.length?'No matching objectives':'Your next step starts here.'),el('p','',objectives.length?'Choose another filter.':'Create a plan and save it to track your progress.'));const button=el('button','primary','Plan a solution');button.dataset.page='plan';empty.append(button);list.append(empty);return;}for(const o of shown){const card=el('article','panel objective-card');const head=el('div','objective-head');const title=el('div');title.append(el('p','eyebrow muted',`${domainName(o.domain).toUpperCase()} / ${o.demo?'LOCAL PLAN':'AI PLAN'}`),el('h2','',o.objective));const del=el('button','icon-btn');del.type='button';del.setAttribute('aria-label',`Delete objective: ${o.objective}`);del.append(icon('trash'));del.addEventListener('click',()=>confirmDelete(o.id));head.append(title,del);card.append(head);const meta=el('div','objective-meta');const completed=new Set(o.done).size;meta.append(el('span','',`${completed} of ${o.steps.length} steps complete`),el('strong','',`${Math.round(completed/o.steps.length*100)}%`));const bar=el('progress');bar.max=o.steps.length;bar.value=completed;bar.setAttribute('aria-label','Objective completion');card.append(meta,bar);const steps=el('div','check-steps');o.steps.forEach((s,i)=>{const label=el('label','check-step');const checkbox=el('input');checkbox.type='checkbox';checkbox.checked=o.done.includes(i);checkbox.dataset.objective=o.id;checkbox.dataset.step=String(i);checkbox.addEventListener('change',async()=>{const done=new Set(o.done);if(checkbox.checked)done.add(i);else done.delete(i);if(await persist(objectives.map(item=>item.id===o.id?{...item,done:[...done]}:item))){const next=[...document.querySelectorAll('input[data-objective]')].find(e=>e.dataset.objective===o.id&&e.dataset.step===String(i));next?.focus();}else checkbox.checked=!checkbox.checked;});label.append(checkbox,el('span','',s));steps.append(label);});card.append(steps);const metric=el('p','limitations',`Success metric: ${o.metric}`);card.append(metric);const execution=el('section','panel');execution.append(el('h3','','Execution workspace'));const assessment=assessProgress(o.steps,o.done,o.checkpoint);execution.append(el('p','eyebrow muted',assessment.state.replaceAll('-',' ').toUpperCase()),el('p','',assessment.nextAction));const notes=el('textarea');notes.rows=4;notes.value=typeof o.executionNotes==='string'?o.executionNotes:'';notes.setAttribute('aria-label','Project evidence, blockers and actual outcomes');notes.placeholder='Record actual results, evidence, blockers and decisions here';const saveNotes=el('button','primary','Save progress evidence');saveNotes.type='button';saveNotes.onclick=async()=>{if(notes.value.length>20000){toast('Progress evidence exceeds 20,000 characters. Export or split your notes.');return;}if(await persist(objectives.map(item=>item.id===o.id?{...item,executionNotes:notes.value,checkpoint:{metricStatus:metricSelect.value,blockedSteps:blockInputs.filter(x=>x.checked&&!x.disabled).map(x=>Number(x.value)),reviewedAt:new Date().toISOString()},updatedAt:new Date().toISOString()}:item)))toast('Progress evidence saved.');};const metricSelect=el('select');metricSelect.setAttribute('aria-label','Reported outcome status');for(const [value,label] of [['unmeasured','Success metric not yet measured'],['met','Success metric reported met'],['not-met','Success metric measured, not met']])metricSelect.append(new Option(label,value));metricSelect.value=o.checkpoint?.metricStatus??'unmeasured';const blockers=el('fieldset');blockers.append(el('legend','','Mark unfinished actions that are blocked'));const blockInputs=o.steps.map((step,i)=>{const label=el('label','check-step');const input=el('input');input.type='checkbox';input.value=String(i);input.disabled=o.done.includes(i);input.checked=!input.disabled&&(o.checkpoint?.blockedSteps??[]).includes(i);label.append(input,el('span','',step));blockers.append(label);return input;});execution.append(notes,metricSelect,blockers,saveNotes);card.append(execution,buildOutcomePanel(o),buildRevisionPanel(o));const memory=el('section','panel');memory.append(el('h3','','Project memory'),el('p','','Saved only with this project. Facts are user-provided, not independently verified.'));for(const entry of o.memory??[]){const row=el('div','memory-row');row.append(el('p','',entry.kind.toUpperCase()+': '+entry.text));const remove=el('button','text-btn','Remove memory');remove.type='button';remove.onclick=async()=>{if(confirm('Remove this memory entry?'))await persist(objectives.map(item=>item.id===o.id?{...item,memory:(item.memory??[]).filter(m=>m.id!==entry.id)}:item));};const edit=el('button','text-btn','Edit memory');edit.type='button';edit.onclick=async()=>{const value=window.prompt('Edit this '+entry.kind,entry.text);if(value===null)return;if(!value.trim()||value.length>1000){toast('Use 1–1,000 characters.');return;}await persist(objectives.map(item=>item.id===o.id?{...item,memory:(item.memory??[]).map(m=>m.id===entry.id?{...m,text:value.trim()}:m)}:item));};row.append(edit,remove);memory.append(row);}const kind=el('select');kind.setAttribute('aria-label','Memory type');for(const k of ['fact','constraint','preference','decision','hypothesis'])kind.append(new Option(k,k));const entry=el('textarea');entry.rows=3;entry.maxLength=1000;entry.setAttribute('aria-label','Project memory entry');entry.placeholder='Record one relevant fact, assumption or preference';const addMemory=el('button','secondary','Save memory');addMemory.type='button';addMemory.onclick=async()=>{if(!entry.value.trim()){toast('Enter a memory first.');return;}if((o.memory??[]).length>=30){toast('Maximum 30 memory entries per project. Remove one first.');return;}await persist(objectives.map(item=>item.id===o.id?{...item,memory:[...(item.memory??[]),{id:crypto.randomUUID(),kind:kind.value,text:entry.value.trim(),createdAt:new Date().toISOString()}]}:item));};memory.append(kind,entry,addMemory);card.append(memory);const review=el('button','primary','Review progress with AI');review.type='button';const feedback=el('div');review.onclick=async()=>{const note=window.prompt('What changed or blocked your progress? (Optional)','');if(note===null)return;if(!confirm('Share this objective, completion status, saved progress evidence, measurements, plan revision history, project memory and your update with Groq for review? Remove confidential information before continuing.'))return;review.disabled=true;try{const context=JSON.stringify({...projectContext(o,note),localAssessment:assessment});await window.lifeInlineAnswer('Review this project progress. Preserve completed work, recommend next steps and explain adjustments, risks and measurable targets. Do not claim to execute tasks. '+context,feedback);}catch(err){feedback.textContent=err.message;}finally{review.disabled=false;}};const exportProject=el('button','text-btn','Export project backup');exportProject.type='button';exportProject.onclick=()=>{if(!confirm('Export an unencrypted copy of this project, including saved memory and evidence?'))return;const blob=new Blob([JSON.stringify({version:1,objective:o},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='mokshagna-project-'+o.id.replace(/[^a-zA-Z0-9-]/g,'')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};card.append(review,exportProject,feedback);list.append(card);}}
function confirmDelete(id){deleting=id;$('dialog-title').textContent=id==='all'?'Delete all saved objectives?':'Delete this objective?';$('dialog-message').textContent='This removes the selected data from this workspace and cannot be undone.';$('confirm-dialog').showModal();$('cancel-delete').focus();}
$('cancel-delete').addEventListener('click',()=>$('confirm-dialog').close());$('confirm-delete').addEventListener('click',async()=>{const next=deleting==='all'?[]:objectives.filter(o=>o.id!==deleting);if(await persist(next)){ $('confirm-dialog').close();toast('Saved data deleted.');}});$('clear').addEventListener('click',()=>{if(objectives.length)confirmDelete('all');else toast('There are no saved objectives.');});
$('export').addEventListener('click',()=>{if(!confirm('Export unencrypted objectives, including saved memory and evidence?'))return;const blob=new Blob([JSON.stringify({version:1,objectives},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='life-ai-objectives.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Export prepared.');});
$('import-backup').onclick=()=>$('backup-file').click();
$('backup-file').onchange=async()=>{const f=$('backup-file').files?.[0];$('backup-file').value='';if(!f)return;try{if(f.size>1200000)throw Error('Backup exceeds workspace capacity.');const result=importBackup(JSON.parse(await f.text()),objectives);if(!result.added){toast('No new projects in backup.');return;}if(confirm('Import '+result.added+' projects into the current workspace? '+result.skipped+' duplicate IDs will be skipped.')){if(await persist(result.plans))toast('Imported '+result.added+' projects.');}}catch(err){toast(err.message);}};
let revision = 0;
function resetPreview() {
  revision++;
  $('result').replaceChildren();
  $('result').hidden = true;
  $('result-empty').hidden = false;
  $('plan-error').hidden = true;
  $('problem').removeAttribute('aria-invalid');
  if (!$('generate').disabled) updateLabel();
}
function updateLabel() {
  $('generate-label').textContent = $('live').checked&&liveAvailable?'Ask MOKSHAGNA AI':'Create local plan';
}
function readGoal(input, alert) {
  const text = input.value.trim();
  if (text) return text;
  alert.textContent = 'Enter a message.';
  alert.hidden = false;
  input.setAttribute('aria-invalid', 'true');
  input.focus();
}
$('domain').addEventListener('change', resetPreview);
$('live').addEventListener('change', resetPreview);
$('problem').addEventListener('input', resetPreview);
$('sample').addEventListener('click', () => {
  $('problem').value = domains.find(d=>d.id===$('domain').value)?.sample ??
    'I want to organise my study week around three important objectives.';
  resetPreview();
  $('problem').focus();
});
$('quick-problem').addEventListener('input', () => {
  $('quick-error').hidden = true;
  $('quick-problem').removeAttribute('aria-invalid');
});
$('quick-form').addEventListener('submit', async e => {
 e.preventDefault();const text=readGoal($('quick-problem'),$('quick-error'));if(!text)return;
 if(!window.lifeInlineAnswer){$('quick-error').textContent='Live AI unavailable. Use the local planner.';$('quick-error').hidden=false;return;}
 if(!confirm('Send this message to the configured AI provider? Remove private information before continuing.'))return;
 const requestRevision=revision;
 const form=e.currentTarget,button=form.querySelector('button[type=submit]');if(button.disabled)return;
 let root=$('home-ai-answer');if(!root){root=document.createElement('div');root.id='home-ai-answer';root.setAttribute('role','status');form.insertAdjacentElement('afterend',root);}
 button.disabled=true;$('quick-problem').value='';const turn=document.createElement('section');const prompt=document.createElement('p');prompt.textContent=text;const edit=document.createElement('button');edit.type='button';edit.textContent='Edit prompt';const answer=document.createElement('div');turn.append(prompt,edit,answer);root.append(turn);while(root.children.length>20)root.firstElementChild.remove();let current=text;edit.onclick=async()=>{if(button.disabled)return;const revised=window.prompt('Edit your prompt',current);if(!revised?.trim()||!confirm('Send the revised message to the AI provider?'))return;button.disabled=true;try{current=revised.trim();prompt.textContent=current;await window.lifeInlineAnswer(current,answer);}finally{button.disabled=false;}};try{if(!window.lifeInlineAnswer)throw Error('AI unavailable');await window.lifeInlineAnswer(text,answer);}catch(err){answer.textContent=err.message;if(requestRevision===revision&&!$('quick-problem').value)$('quick-problem').value=text;}finally{button.disabled=false;}
});
async function api(path,body){if(portable)return portable(path,body);const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});const data=await response.json();if(!response.ok)throw new Error(data.error?.message??'Request failed. Try again.');return data;}
function renderResult(r){const root=$('result');root.replaceChildren();$('result-empty').hidden=true;root.hidden=false;const head=el('div','result-top');head.append(el('span','eyebrow muted','YOUR ACTION PLAN'),el('span','mode-pill',r.demo?'LOCAL TEMPLATE':'LIVE AI'));root.append(head,el('h2','result-objective',r.objective));const steps=el('ol','result-steps');r.steps.forEach((s,i)=>{const li=el('li');li.append(el('span','step-index',String(i+1).padStart(2,'0')),el('span','',s));steps.append(li);});root.append(steps);const metric=el('div','metric-block');metric.append(el('span','text-tag','SUCCESS METRIC'),el('p','',r.metric));root.append(metric);const limits=el('div','limitations');limits.append(el('strong','','Limitations'));const ul=el('ul');r.limitations.forEach(s=>ul.append(el('li','',s)));limits.append(ul);root.append(limits);const save=el('button','primary full');save.append(icon('plus'),document.createTextNode('Save objective'),icon('arrow-right','push-right'));save.addEventListener('click',async()=>{if(objectives.length>=100){toast('Maximum 100 saved objectives. Delete one first.');return;}if(await persist([{id:crypto.randomUUID(),objective:r.objective,domain:r.domain,steps:r.steps,metric:r.metric,limitations:r.limitations,demo:r.demo,done:[],createdAt:new Date().toISOString()},...objectives])){$('plan-form').reset();
    resetPreview();toast('Objective saved.');navigate('objectives');}});root.append(save);}
$('plan-form').addEventListener('submit', async e => {
 e.preventDefault();const problem=readGoal($('problem'),$('plan-error'));if(!problem)return;
 const button=$('generate');if(button.disabled)return;button.disabled=true;const selectedDomain=$('domain').value,requestRevision=revision;
 $('result-empty').hidden=true;try{
 if(!liveAvailable||!$('live').checked){
   const plan=await api('/api/workflow/preview',{problem,domain:selectedDomain,mode:'local'});
   if(requestRevision===revision)renderResult(plan);
   return;
 }
 if(!confirm('Share this goal and any included decision evidence with Groq to generate an AI plan? Remove confidential information first.')){if(requestRevision===revision)$('result-empty').hidden=false;return;}
 const topic=window.prompt('Optional public research topic (Wikipedia). Do not enter personal information. Leave blank to skip.','');const researchTopic=topic?.trim().replace(/[\r\n]/g,' ').slice(0,240)||'';const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({researchConsent:Boolean(researchTopic),researchTopic,messages:[{role:'user',text:'Identify the underlying problem before creating an actionable plan for the following goal in domain '+selectedDomain+'. Return ONLY a JSON object with keys objective (string), steps (array of 3 to 8 concrete sequential actions, each with a suggested timeframe and measurable deliverable), metric (string with measurable success criteria), limitations (array of strings describing assumptions, risks and information requiring verification). In objective distinguish the desired outcome from the presenting symptom. In limitations explicitly identify missing facts, plausible root causes (label hypotheses), constraints and assumptions. If essential information is missing, make the first step a diagnostic or clarification task rather than an irreversible action. Prioritize low-cost reversible steps and measurable evidence. Do not invent user circumstances or claim live research or completed actions. Goal: '+problem+(researchTopic?'\nResearch topic: '+researchTopic:'')}]}),signal:AbortSignal.timeout(45000)});const data=await response.json();if(!response.ok)throw Error(data.error||'Planning unavailable');if(data.partial===true)throw Error('AI plan was incomplete. Retry with a more focused goal or use a local plan.');const raw=String(data.answer||'').trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');const p=JSON.parse(raw);if(!p||typeof p.objective!=='string'||!p.objective.trim()||p.objective.length>2400||!Array.isArray(p.steps)||p.steps.length<3||p.steps.length>8||p.steps.some(s=>typeof s!=='string'||!s.trim()||s.length>600)||typeof p.metric!=='string'||!p.metric.trim()||p.metric.length>1000||!Array.isArray(p.limitations)||p.limitations.length>10||p.limitations.some(s=>typeof s!=='string'||s.length>600))throw Error('AI returned an invalid plan. Please retry.');if(requestRevision!==revision)return;renderResult({objective:p.objective,steps:p.steps,metric:p.metric,limitations:[data.researchUsed?'Wikipedia excerpts retrieved; verify relevance and cited claims.':'No external research retrieved for this plan.',...p.limitations],domain:selectedDomain,demo:false});}catch(err){if(requestRevision===revision){$('result-empty').hidden=false;$('plan-error').textContent=err.message;$('plan-error').hidden=false;}}finally{button.disabled=false;updateLabel();}
});
const rupees=paise=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:paise%100===0?0:2,maximumFractionDigits:2}).format(paise/100);
$('budget-form').addEventListener('submit',async e=>{e.preventDefault();$('budget-error').hidden=true;const button=e.currentTarget.querySelector('button[type=submit]');button.disabled=true;try{const r=await api('/api/budget',Object.fromEntries(new FormData(e.currentTarget)));$('budget-available').textContent=rupees(r.available);$('budget-available').classList.toggle('negative',r.available<0);$('budget-message').textContent=r.available<0?'Planned spending and savings exceed income. Review your inputs.':'Remaining after expenses and planned savings.';$('expenses-label').textContent=rupees(r.expenses);$('saving-label').textContent=rupees(r.saving);const max=Math.max(r.income,r.expenses,r.saving,1);$('expenses-bar').max=max;$('expenses-bar').value=r.expenses;$('saving-bar').max=max;$('saving-bar').value=r.saving;}catch(err){$('budget-error').textContent=err.message;$('budget-error').hidden=false;}finally{button.disabled=false;}});
document.addEventListener('click',e=>{const link=e.target.closest('[data-page]');if(link){e.preventDefault();navigate(link.dataset.page,link.dataset.domain);}const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{const active=b===f;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});renderObjectives();}});
async function status(){
  try{
    if(!portable){liveAvailable=false;$('live-control').hidden=true;$('provider-status').textContent='Local template mode. Live Groq chat requires the hosted preview.';$('provider-badge').textContent='LOCAL';return;}
    const r=await fetch('/api/chat',{signal:AbortSignal.timeout(6000),cache:'no-store'});
    if(!r.ok)throw Error();
    const data=await r.json();liveAvailable=data.configured===true;
    $('live-control').hidden=!liveAvailable;$('provider-status').textContent=liveAvailable?'Live AI configured. Enable it to share your goal with the provider.':'Local template mode; AI not configured.';$('provider-badge').textContent=liveAvailable?'LIVE OPTIONAL':'LOCAL';
  }catch{liveAvailable=false;$('live-control').hidden=true;$('provider-status').textContent='Live AI unavailable. Local templates remain available.';$('provider-badge').textContent='LOCAL';}
  finally{updateLabel();}
}
buildDomains();paintIcons();updateTheme();renderCounts();renderObjectives();$('date-label').textContent=new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());navigate(location.hash.slice(1)||'home',undefined,false);updateLabel();status();

window.addEventListener('life-workspace-change',()=>{$('home-ai-answer')?.remove();$('quick-problem').value='';$('problem').value='';$('objective-search').value='';resetPreview();});
if(portable){const p=el('article','panel privacy-panel');p.append(el('h2','','Device profile controls'),el('p','','Delete only the currently signed-in device profile. Cloud backups and guest projects are separate. Export a backup first.'));const del=el('button','danger','Delete current device profile');del.type='button';del.onclick=async()=>{if(!account.name){toast('Sign into the device profile first.');return;}if(saving||authBusy)return;const typed=window.prompt('Permanently delete this device profile and its local projects? Type the profile name: '+account.name,'');if(typed!==account.name)return;authBusy=true;try{await api('/api/account/delete-device-profile',{});window.dispatchEvent(new Event('life-workspace-change'));location.reload();}catch(e){toast(e.message);}finally{authBusy=false;}};p.append(del);$('page-settings').querySelector('.settings-stack')?.append(p);}

/* Optional cloud snapshot workspace: explicit backup/restore only, no background uploads. */
async function mountCloudBackup(){
 const parent=$('page-settings')?.querySelector('.settings-stack');if(!parent||!portable)return;
 const panel=el('article','panel privacy-panel');panel.id='cloud-backup';panel.append(el('h2','','Cloud backup (preview)'));
 const status=el('p','','Checking cloud availability…');status.setAttribute('role','status');panel.append(status);parent.append(panel);
 let configured=false;
 try{const response=await fetch('/api/cloud',{cache:'no-store',signal:AbortSignal.timeout(6000)});if(response.ok)configured=(await response.json()).configured===true;}catch{}
 if(!configured){status.textContent='Cloud backup is not configured. Local planning and JSON export/restore remain available.';return;}
 panel.append(el('p','','Optional manual backup for this workspace. Prefer passphrase encryption; legacy plain backups are readable by the database service. Existing verified cloud account required. This is not automatic synchronisation.'));
 const login=el('form');const email=el('input');email.type='email';email.required=true;email.maxLength=254;email.autocomplete='email';email.setAttribute('aria-label','Cloud email');
 const password=el('input');password.type='password';password.required=true;password.maxLength=256;password.autocomplete='current-password';password.setAttribute('aria-label','Cloud password');
 const enter=el('button','primary','Sign in to cloud');enter.type='submit';login.append(email,password,enter);panel.append(login);
 const controls=el('div','cloud-controls');controls.hidden=true;panel.append(controls);
 const makeButton=(label)=>{const b=el('button','secondary',label);b.type='button';controls.append(b);return b;};
 const load=makeButton('Load cloud backup'),save=makeButton('Back up current workspace'),encryptedSave=makeButton('Save encrypted cloud backup'),unlock=makeButton('Unlock encrypted cloud backup'),restore=makeButton('Restore new projects locally'),merge=makeButton('Review differences and merge'),remove=makeButton('Delete cloud backup'),exit=makeButton('Sign out of cloud');const mergePanel=el('section');mergePanel.id='cloud-merge-preview';controls.append(mergePanel);
 const cloudPass=el('input');cloudPass.type='password';cloudPass.autocomplete='new-password';cloudPass.minLength=12;cloudPass.maxLength=256;cloudPass.setAttribute('aria-label','Cloud backup passphrase');cloudPass.placeholder='Separate backup passphrase (12+ characters)';controls.insertBefore(cloudPass,encryptedSave);
 function readSnapshot(data){if(data.encrypted)return {revision:data.revision,encrypted:cleanEncryptedEnvelope(data.encrypted),plans:null,updatedAt:data.updatedAt};return {revision:data.revision,plans:cleanProjects(data.plans),updatedAt:data.updatedAt};}
 let token='',snapshot=null,busy=false,generation=0,controller=null;
 function render(){
  login.hidden=Boolean(token);controls.hidden=!token;
  enter.disabled=busy;load.disabled=busy;save.disabled=busy||!snapshot||Boolean(snapshot.encrypted);encryptedSave.disabled=busy||!snapshot||Boolean(snapshot.encrypted&&!snapshot.plans);unlock.disabled=busy||!snapshot?.encrypted||Boolean(snapshot.plans);cloudPass.disabled=busy;restore.disabled=busy||!snapshot?.plans?.length;merge.disabled=busy||!snapshot?.plans;remove.disabled=busy||!snapshot?.revision;exit.disabled=busy;
 }
 function reset(message){
  generation++;controller?.abort();token='';snapshot=null;mergePanel.replaceChildren();busy=false;password.value='';cloudPass.value='';email.value='';status.textContent=message;render();
 }
 async function invoke(action,fields={},credential=token){
  const c=new AbortController();controller=c;
  const response=await fetch('/api/cloud',{method:'POST',headers:{'Content-Type':'application/json',...(credential?{Authorization:'Bearer '+credential}:{})},body:JSON.stringify({action,...fields}),cache:'no-store',signal:AbortSignal.any([c.signal,AbortSignal.timeout(30000)])});
  let data;try{data=await response.json();}catch{throw Error('Cloud service returned an unreadable response.');}
  if(!response.ok){const error=Error(typeof data.error==='string'?data.error:'Cloud request failed.');error.status=response.status;throw error;}return data;
 }
 async function run(work){
  if(busy)return;const gen=generation;busy=true;render();status.textContent='Working…';
  const current=()=>generation===gen;
  try{await work(current);}catch(e){if(current()){if(e.status===401)reset('Cloud sign-in required. Local projects were not changed.');else{if(e.status===409)snapshot=null;status.textContent=e.message;}}}
  finally{if(current()){busy=false;controller=null;render();}}
 }
 login.onsubmit=e=>{e.preventDefault();if(busy)return;const credentials={email:email.value,password:password.value};password.value='';run(async current=>{const data=await invoke('signin',credentials,'');if(!current())return;if(typeof data.accessToken!=='string')throw Error('Invalid cloud sign-in response.');token=data.accessToken;snapshot=null;email.value='';status.textContent='Cloud signed in. Load the existing backup before saving.';});};
 load.onclick=()=>{mergePanel.replaceChildren();return run(async current=>{const data=await invoke('load');if(!current())return;snapshot=readSnapshot(data);status.textContent=snapshot.encrypted?'Encrypted cloud backup loaded. Unlock locally with your passphrase.':snapshot.revision?'Cloud backup loaded: '+snapshot.plans.length+' projects. Updated '+snapshot.updatedAt+'.':'No cloud backup exists yet.';});};
 save.onclick=()=>{if(!snapshot||snapshot.encrypted||!confirm('Replace the cloud backup with all projects in the current local workspace? This uploads their readable content, evidence and memory.'))return;const plans=cleanProjects(objectives),revision=snapshot.revision;run(async current=>{const data=await invoke('save',{plans,revision});if(!current())return;snapshot={revision:data.revision,plans:cleanProjects(data.plans),updatedAt:data.updatedAt};status.textContent='Cloud backup saved: '+snapshot.plans.length+' projects.';});};
 encryptedSave.onclick=()=>{if(busy||!snapshot||snapshot.encrypted&&!snapshot.plans)return;const password=cloudPass.value;cloudPass.value='';if(password.trim().length<12){status.textContent='Use a strong backup passphrase of at least 12 characters.';return;}if(!confirm('Encrypt all current workspace projects on this device, then upload the encrypted backup? Keep your passphrase safe; it cannot be recovered. This replaces the current cloud backup.'))return;const plans=cleanProjects(objectives),revision=snapshot.revision;run(async current=>{const encrypted=await encryptBackup(plans,password);if(!current())return;const data=await invoke('saveEncrypted',{encrypted,revision});if(!current())return;const next=readSnapshot(data);if(!next.encrypted)throw Error('Cloud did not return an encrypted backup.');snapshot={...next,plans};status.textContent='Encrypted cloud backup saved. The passphrase was not sent.';});};
 unlock.onclick=()=>{if(busy||!snapshot?.encrypted)return;const password=cloudPass.value;cloudPass.value='';const encrypted=snapshot.encrypted;run(async current=>{const plans=await decryptBackup(encrypted,password);if(!current())return;snapshot={...snapshot,plans};status.textContent='Encrypted backup unlocked locally: '+plans.length+' projects. Restore or review differences explicitly.';});};
 restore.onclick=()=>{if(!snapshot?.plans)return;run(async current=>{const result=importBackup({version:1,objectives:snapshot.plans},objectives);if(!result.added){status.textContent='No new projects to restore. Existing projects were preserved.';return;}if(!confirm('Restore '+result.added+' new projects into the current workspace? Existing IDs will be preserved.')){status.textContent='Restore cancelled.';return;}if(current()&&await persist(result.plans))status.textContent='Restored '+result.added+' new projects.';else if(current())status.textContent='Local restore failed.';});};
 merge.onclick=()=>{if(!snapshot?.plans)return;mergePanel.replaceChildren();try{
  const localVersion=JSON.stringify(cleanProjects(objectives)),remoteVersion=snapshot.revision;
  const diff=compareWorkspaces(objectives,snapshot.plans);
  mergePanel.append(el('h3','','Review workspace differences'),el('p','','Local-only: '+diff.localOnly.length+' · Cloud-only: '+diff.remoteOnly.length+' · Identical: '+diff.identical.length+' · Conflicting: '+diff.conflicts.length),el('p','','Both local-only and cloud-only projects are kept. Deletions are not inferred. Nothing is uploaded by this merge.'));
  const choices=Object.create(null);
  for(const c of diff.conflicts){const box=el('div','panel');box.append(el('p','','Local: '+c.local.objective),el('p','','Cloud: '+c.remote.objective),el('p','','Local and cloud progress: '+c.local.done.length+' / '+c.local.steps.length+' and '+c.remote.done.length+' / '+c.remote.steps.length));const detail=el('details');detail.append(el('summary','','Inspect complete differences'),el('pre','',JSON.stringify({local:c.local,cloud:c.remote},null,2)));box.append(detail);const select=el('select');select.setAttribute('aria-label','Resolve conflict '+c.id);for(const [value,label] of [['','Choose explicitly'],['local','Keep local'],['remote','Keep cloud'],['both','Keep both as separate projects']])select.append(new Option(label,value));select.onchange=()=>choices[c.id]=select.value;box.append(select);mergePanel.append(box);}
  const apply=el('button','primary','Apply reviewed merge locally');apply.type='button';apply.onclick=async()=>{try{if(busy||!snapshot||snapshot.revision!==remoteVersion||JSON.stringify(cleanProjects(objectives))!==localVersion)throw Error('Workspace changed. Review differences again.');const plans=mergeWorkspaces(objectives,snapshot.plans,choices);if(!confirm('Apply this reviewed merge to your local workspace? No cloud backup is changed.'))return;if(await persist(plans)){mergePanel.replaceChildren();status.textContent='Merged '+plans.length+' projects locally. Back up explicitly to update cloud.';}}catch(e){status.textContent=e.message;}};mergePanel.append(apply);
 }catch(e){status.textContent=e.message;}};
 remove.onclick=()=>{if(!snapshot?.revision||!confirm('Permanently delete this cloud backup? Local projects are unchanged.'))return;const revision=snapshot.revision;run(async current=>{await invoke('delete',{revision});if(!current())return;snapshot={revision:null,plans:[],updatedAt:null};status.textContent='Cloud backup deleted. Local projects unchanged.';});};
 exit.onclick=async()=>{const credential=token;reset('Cloud signed out on this device.');const gen=generation;try{await invoke('signout',{},credential);}catch{if(generation===gen&&!token)status.textContent='Cloud signed out locally; remote session revocation was not confirmed.';}};
 window.addEventListener('life-workspace-change',()=>reset('Local workspace changed. Sign in to cloud again before backing up.'));
 status.textContent='Cloud backup available. Sign in to a verified account.';render();
}
mountCloudBackup();

function mountEncryptedBackup(){
 const parent=$('page-settings')?.querySelector('.settings-stack');if(!parent)return;
 const panel=el('article','panel privacy-panel');panel.id='encrypted-backup';panel.append(el('h2','','Encrypted local backup'),el('p','','Protect a portable copy of your projects with a separate passphrase. Keep it safe; there is no passphrase recovery. This does not encrypt existing cloud backups.'));
 const pass=el('input');pass.type='password';pass.minLength=12;pass.maxLength=256;pass.autocomplete='new-password';pass.setAttribute('aria-label','Backup passphrase');pass.placeholder='Choose a strong passphrase';
 const download=el('button','secondary','Download encrypted backup'),restore=el('button','secondary','Restore encrypted backup');download.type=restore.type='button';
 const picker=el('input');picker.type='file';picker.accept='.json';picker.hidden=true;const status=el('p');status.setAttribute('role','status');panel.append(pass,download,restore,picker,status);parent.append(panel);
 let busy=false,generation=0;
 function render(){download.disabled=restore.disabled=busy;pass.disabled=busy;}
 async function run(work){if(busy)return;const password=pass.value;pass.value='';if(password.length<12){status.textContent='Enter a passphrase of at least 12 characters.';return;}busy=true;const gen=generation;render();status.textContent='Processing locally…';const current=()=>gen===generation;try{await work(password,current);}catch(e){if(current())status.textContent=e.message;}finally{if(current()){busy=false;render();}}}
 download.onclick=()=>{if(!confirm('Create an encrypted backup of all projects in this workspace? Keep your passphrase separately.'))return;run(async(password,current)=>{const data=await encryptBackup(objectives,password);if(!current())return;const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'})),a=el('a');a.href=url;a.download='mokshagna-encrypted-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Encrypted backup prepared.';});};
 restore.onclick=()=>picker.click();picker.onchange=()=>{const f=picker.files?.[0];picker.value='';if(!f)return;run(async(password,current)=>{if(f.size>1700000)throw Error('Encrypted backup exceeds capacity.');const plans=await decryptBackup(JSON.parse(await f.text()),password);if(!current())return;const result=importBackup({version:1,objectives:plans},objectives);if(!result.added){status.textContent='No new projects; existing IDs preserved.';return;}if(confirm('Restore '+result.added+' new projects? Existing project IDs will not be overwritten.')&&current()&&await persist(result.plans))status.textContent='Restored '+result.added+' new projects.';else if(current())status.textContent='Restore not applied.';});};
 window.addEventListener('life-workspace-change',()=>{generation++;busy=false;pass.value='';picker.value='';status.textContent='Workspace changed. Backup controls reset.';render();});
}
mountEncryptedBackup();

function mountMissionWorkspace(){
 const root=$('page-tools');if(!root)return;
 const panel=el('article','panel planner-panel');panel.id='mission-workspace';panel.append(el('h2','','Mission intelligence'),el('p','','Define the actual outcome, gather evidence, compare approaches and review an execution plan. Missing information stays explicitly unknown.'));
 const form=el('form'),inputs={},labels={goal:'Goal or intended outcome',symptom:'Current problem or symptom',baseline:'Current measurable baseline',target:'Success criterion',deadline:'Timeframe or deadline',resources:'Available resources',constraints:'Constraints and risks',evidence:'Evidence and observations'};
 const caps={goal:1500,symptom:1200,baseline:600,target:600,deadline:160,resources:800,constraints:800,evidence:2000};
 for(const [key,label] of Object.entries(labels)){const wrap=el('label','',label),i=el('textarea');i.rows=key==='goal'||key==='evidence'?3:2;i.maxLength=caps[key];i.required=key==='goal';i.setAttribute('aria-label',label);wrap.append(i);inputs[key]=i;form.append(wrap);}
 const status=el('p');status.setAttribute('role','status');const result=el('section');const review=el('button','primary','Assess mission locally');review.type='submit';const ai=el('button','secondary','Analyze mission with AI');ai.type='button';const cancel=el('button','text-btn','Cancel mission analysis');cancel.type='button';cancel.hidden=true;
 form.append(review,ai,cancel);panel.append(form,status,result);root.append(panel);
 let generation=0,controller=null;
 const read=()=>Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));
 function reset(){generation++;controller?.abort();controller=null;ai.disabled=false;cancel.hidden=true;result.replaceChildren();status.textContent='';}
 form.oninput=reset;cancel.onclick=()=>{reset();status.textContent='Analysis cancelled.';};
 function planCard(plan,demo){const box=el('article','panel');box.append(el('h3','','Proposed execution plan'),el('p','',plan.objective));const list=el('ol');plan.steps.forEach(step=>list.append(el('li','',step)));box.append(list,el('p','','Success criterion: '+plan.metric));for(const note of plan.limitations)box.append(el('p','limitations',note));const handoff=el('button','primary','Review and save this plan');handoff.type='button';handoff.onclick=()=>{const domain=$('domain').value||'general';navigate('plan',domain);resetPreview();renderResult({...plan,domain,demo});};box.append(handoff);result.append(box);}
 form.onsubmit=e=>{e.preventDefault();reset();try{const input=read(),r=missionReadiness(input);status.textContent=r.provided+' of '+r.total+' briefing fields provided. This measures completeness, not likelihood of success.';result.append(el('h3','','Information to clarify'));for(const q of r.missing)result.append(el('p','',q.question));if(r.ready)result.append(el('p','','All briefing fields supplied; independently verify their accuracy.'));planCard(localMissionPlan(input),true);}catch(e){status.textContent=e.message;}};
 ai.onclick=async()=>{if(controller)return;let prompt;try{prompt=missionPrompt(read());}catch(e){status.textContent=e.message;return;}if(!confirm('Send this mission brief, including its evidence and constraints, to the AI provider for analysis? Remove confidential information first.'))return;reset();const gen=generation,c=new AbortController();controller=c;ai.disabled=true;cancel.hidden=false;status.textContent='Analyzing mission…';
 try{const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',text:prompt}]}),signal:AbortSignal.any([c.signal,AbortSignal.timeout(45000)])});const data=await response.json();if(!response.ok)throw Error(data.error||'AI unavailable');if(data.partial===true)throw Error('The model returned an incomplete mission analysis. Use a more focused brief.');const analysis=parseMissionAnalysis(data.answer);if(gen!==generation)return;
 status.textContent='AI analysis is a proposal, not independently verified evidence.';
 result.append(el('h3','','Diagnosis'),el('p','',analysis.diagnosis),el('h3','','Assumptions and questions'));
 for(const a of analysis.assumptions)result.append(el('p','','Assumption: '+a));for(const q of analysis.questions)result.append(el('p','','Question: '+q));
 result.append(el('h3','','Alternative approaches'));for(const a of analysis.alternatives){const box=el('article','panel');box.append(el('h4','',a.name),el('p','','Benefit: '+a.benefit),el('p','','Drawback: '+a.drawback),el('p','','Reversible test: '+a.test));result.append(box);}
 planCard({...analysis.plan,limitations:['AI proposal; verify claims and feasibility independently.',...analysis.plan.limitations]},false);
 }catch(e){if(gen===generation)status.textContent='Analysis unavailable: '+e.message+' You can still assess this mission locally.';}finally{if(gen===generation){controller=null;ai.disabled=false;cancel.hidden=true;}}};
 window.addEventListener('life-workspace-change',()=>{reset();Object.values(inputs).forEach(i=>i.value='');});
}
mountMissionWorkspace();

function buildOutcomePanel(o){
 const panel=el('section','panel outcome-panel');panel.append(el('h3','','Outcome measurements'),el('p','','Record actual measurements separately from completed actions. Values are user-reported, not independently verified.'));
 const field=(label,type='number',value='')=>{const wrap=el('label','',label),input=el('input');input.type=type;input.value=value;input.setAttribute('aria-label',label);if(type==='number')input.step='any';wrap.append(input);panel.append(wrap);return input;};
 const save=async outcome=>{const next=objectives.map(item=>{if(item.id!==o.id)return item;const updated={...item,updatedAt:new Date().toISOString()};if(outcome===undefined)delete updated.outcome;else updated.outcome=outcome;return updated;});if(await persist(next))toast('Outcome measurements saved.');};
 const button=(name,handler,cls='secondary')=>{const b=el('button',cls,name);b.type='button';b.onclick=handler;panel.append(b);return b;};
 const number=input=>{if(!input.value.trim()||!Number.isFinite(Number(input.value)))throw Error('Enter a valid finite number.');return Number(input.value);};
 if(!o.outcome){
  const unit=field('Measurement unit','text');unit.maxLength=80;const baseline=field('Baseline value'),target=field('Target value');
  const label=el('label','','Desired direction'),direction=el('select');direction.setAttribute('aria-label','Desired direction');direction.append(new Option('Increase','increase'),new Option('Decrease','decrease'));label.append(direction);panel.append(label);
  button('Set measurable target',async()=>{try{await save(cleanOutcome({unit:unit.value,direction:direction.value,baseline:number(baseline),target:number(target),measurements:[]}));}catch(e){toast(e.message);}},'primary');
 }else{
  const x=o.outcome,r=outcomeSummary(x),fmt=v=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:4}).format(v);
  panel.append(el('p','','Baseline '+fmt(x.baseline)+' '+x.unit+' · Target '+fmt(x.target)+' '+x.unit+' ('+x.direction+')'));
  if(r.latest){panel.append(el('p','outcome-result',fmt(r.latest.value)+' '+x.unit+' · '+(r.met?'Reported target met':'Reported target not met')),el('p','','Measured improvement toward target: '+fmt(r.progress)+'% · Remaining gap: '+fmt(r.gap)+' '+x.unit),el('p','limitations','Latest reported measurement: '+r.latest.date+'. Verify the evidence independently.'));}
  else panel.append(el('p','','No measurements recorded yet.'));
  const records=el('details');records.append(el('summary','','Measurement history ('+x.measurements.length+')'));for(const m of [...x.measurements].sort((a,b)=>b.date.localeCompare(a.date))){const row=el('div','memory-row');row.append(el('p','',m.date+' — '+fmt(m.value)+' '+x.unit+(m.note?' — '+m.note:'')));const remove=el('button','text-btn','Remove measurement');remove.type='button';remove.onclick=async()=>{if(confirm('Remove this measurement?'))await save({...x,measurements:x.measurements.filter(item=>item.id!==m.id)});};row.append(remove);records.append(row);}panel.append(records);
  const now=new Date(),date=field('Measurement date','date',String(now.getFullYear())+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')),value=field('Observed value'),note=field('Measurement evidence','text');note.maxLength=500;
  button('Record measurement',async()=>{try{await save(appendMeasurement(x,{id:crypto.randomUUID(),date:date.value,value:number(value),note:note.value.trim()}));}catch(e){toast(e.message);}},'primary');
  button('Reset measurement setup',async()=>{if(confirm('Remove the current target and all its measurements? Export a project backup first if needed.'))await save(undefined);});
 }
 return panel;
}
function buildRevisionPanel(o){
 const details=el('details','panel revision-panel');details.append(el('summary','','Revise action plan'),el('p','','Unchanged actions retain completion status. Prior actions are archived. Changed actions require fresh verification.'));
 const input=el('textarea');input.rows=6;input.value=o.steps.join('\n');input.setAttribute('aria-label','Revised actions, one per line');const reason=el('textarea');reason.rows=2;reason.maxLength=500;reason.setAttribute('aria-label','Reason for plan revision');details.append(input,reason);
 const save=el('button','secondary','Review and apply revision');save.type='button';save.onclick=async()=>{try{const result=reviseProjectSteps(o,input.value.split('\n').map(s=>s.trim()).filter(Boolean),reason.value);const msg=result.removedCompleted.length?'This archives '+result.removedCompleted.length+' previously completed actions and resets the reported outcome status. Apply revision?':'Apply revision, preserving unchanged actions and archiving the prior plan?';if(confirm(msg)&&await persist(objectives.map(item=>item.id===o.id?result.project:item)))toast('Plan revised. Previous actions archived.');}catch(e){toast(e.message);}};details.append(save);
 if(o.revisionHistory?.length){const history=el('details');history.append(el('summary','','Prior plans ('+o.revisionHistory.length+')'));for(const v of [...o.revisionHistory].reverse()){history.append(el('p','',v.revisedAt.slice(0,10)+' — '+(v.reason||'No reason recorded')));const list=el('ol');v.steps.forEach((a,i)=>list.append(el('li','',(v.done.includes(i)?'Completed: ':'Pending: ')+a)));history.append(list);}details.append(history);}
 return details;
}
