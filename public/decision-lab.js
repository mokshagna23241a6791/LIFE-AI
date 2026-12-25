import {decisionSummary,weightSensitivity,checkFeasibility,riskPriority} from '/src/decision-engine.mjs';
// No network or browser storage: user inputs remain in this workspace until explicitly used.
function mountDecisionLab(){
  const root=document.getElementById('page-tools');
  if(!root||document.getElementById('decision-lab'))return;
  const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
  const section=make('article',undefined,'panel planner-panel');section.id='decision-lab';
  section.append(make('p','DECISION INTELLIGENCE','eyebrow muted'),make('h2','Decision lab'),make('p','Compare your alternatives using evidence, adjustable importance weights, resource limits and risk. Scores are judgement-based, not probabilities. Blank ratings remain unknown.'));
  const form=make('form'),goal=make('textarea');goal.rows=3;goal.maxLength=2000;goal.placeholder='What decision do you need to make?';
  const output=make('section');output.setAttribute('aria-live','polite');
  let calculated=null;
  const invalidate=()=>{calculated=null;output.replaceChildren(make('p','Inputs changed. Compare again to refresh results.'));};
  const field=(caption,input)=>{const l=make('label',caption);l.append(input);return l;};
  const input=(type,value,handler,placeholder)=>{const i=make('input');i.type=type;i.value=value??'';if(placeholder)i.placeholder=placeholder;i.addEventListener('input',()=>{handler(i.value);invalidate();});return i;};
  const num=(value,handler,min,max,step='any')=>{const i=input('number',value,v=>handler(v.trim()===''?null:Number(v)));i.min=String(min);if(max!==null)i.max=String(max);i.step=step;return i;};
  const button=(caption,handler,cls='text-btn')=>{const b=make('button',caption,cls);b.type='button';b.onclick=handler;return b;};
  const initialOption=name=>({name,ratings:[],evidence:'',estimates:{cost:null,days:null,hours:null},likelihood:null,impact:null,mitigation:''});
  let criteria=[{name:'Affordability',weight:50},{name:'Expected benefit',weight:50}],options=[initialOption('Option A'),initialOption('Option B')],limits={cost:null,days:null,hours:null};
  options.forEach(o=>o.ratings=criteria.map(()=>null));
  const criteriaArea=make('fieldset'),optionsArea=make('fieldset'),resources=make('fieldset');
  const resourceLabels={cost:'Cost (₹)',days:'Calendar days',hours:'Effort hours'};
  resources.append(make('legend','Hard resource limits'));
  for(const [k,label] of Object.entries(resourceLabels))resources.append(field(label,num(limits[k],v=>limits[k]=v,0,null)));
  function renderCriteria(){
    criteriaArea.replaceChildren(make('legend','Decision criteria'));
    criteria.forEach((c,i)=>{
      const row=make('div',undefined,'budget-inputs');
      row.append(field('Criterion '+(i+1),input('text',c.name,v=>c.name=v)),field('Importance (0–100)',num(c.weight,v=>c.weight=v,0,100)));
      if(criteria.length>1)row.append(button('Remove criterion '+(i+1),()=>{criteria.splice(i,1);options.forEach(o=>o.ratings.splice(i,1));render();invalidate();}));
      criteriaArea.append(row);
    });
    const add=button('Add criterion',()=>{criteria.push({name:'Criterion '+(criteria.length+1),weight:50});options.forEach(o=>o.ratings.push(null));render();invalidate();});
    add.disabled=criteria.length>=10;criteriaArea.append(add);
  }
  function renderOptions(){
    optionsArea.replaceChildren(make('legend','Alternatives and evidence'));
    options.forEach((o,i)=>{
      const card=make('section',undefined,'panel');
      card.append(field('Alternative '+(i+1),input('text',o.name,v=>o.name=v)));
      criteria.forEach((c,j)=>card.append(field('Rating for '+c.name+' (0–10; higher is better)',num(o.ratings[j],v=>o.ratings[j]=v,0,10))));
      const evidence=make('textarea');evidence.rows=3;evidence.maxLength=4000;evidence.value=o.evidence;evidence.placeholder='Evidence, assumptions or missing facts';evidence.oninput=()=>{o.evidence=evidence.value;invalidate();};card.append(field('Supporting evidence',evidence));
      const resourceRow=make('div',undefined,'budget-inputs');for(const [k,label] of Object.entries(resourceLabels))resourceRow.append(field('Estimated '+label,num(o.estimates[k],v=>o.estimates[k]=v,0,null)));card.append(resourceRow);
      const riskRow=make('div',undefined,'budget-inputs');riskRow.append(field('Risk likelihood (1–5)',num(o.likelihood,v=>o.likelihood=v,1,5,'1')),field('Risk impact (1–5)',num(o.impact,v=>o.impact=v,1,5,'1')),field('Mitigation',input('text',o.mitigation,v=>o.mitigation=v)));card.append(riskRow);
      if(options.length>2)card.append(button('Remove alternative '+(i+1),()=>{options.splice(i,1);render();invalidate();}));
      optionsArea.append(card);
    });
    const add=button('Add alternative',()=>{const o=initialOption('Option '+(options.length+1));o.ratings=criteria.map(()=>null);options.push(o);render();invalidate();});add.disabled=options.length>=10;optionsArea.append(add);
  }
  function render(){renderCriteria();renderOptions();}
  // Keep rating labels up to date without losing focus during typing.
  criteriaArea.addEventListener('focusout',e=>{if(e.target.type==='text')renderOptions();});
  goal.oninput=invalidate;
  function buildPlan(o,r,feasibility){
    const prompt=document.getElementById('problem');
    const nav=document.querySelector('[data-page="plan"]');
    if(!prompt||!nav){output.append(make('p','Planner unavailable. Copy the evidence manually.'));return;}
    const constraints=Object.entries(limits).filter(([,v])=>v!==null).map(([k,v])=>resourceLabels[k]+': '+v).join('; ');
    const uncertainty=criteria.filter((c,i)=>c.weight>0&&o.ratings[i]===null).map(c=>c.name).join(', ');
    prompt.value=['Decision goal: '+(goal.value.trim()||'Not yet specified'),'Selected alternative: '+o.name,'User-entered weighted score range: '+r.lower.toFixed(1)+'–'+r.upper.toFixed(1)+' / 100 (not probability).','Evidence and assumptions: '+(o.evidence.trim()||'No evidence entered.'),'Constraints: '+(constraints||'None specified.'),'Feasibility: '+feasibility.status,'Unknown criteria: '+(uncertainty||'None entered.'),'Risk mitigation: '+(o.mitigation.trim()||'Not specified.'),'Create a reversible, evidence-based execution plan. Recheck resource constraints and missing facts before committing.'].join('\n');
    nav.click();prompt.dispatchEvent(new Event('input',{bubbles:true}));prompt.focus();
  }
  const submit=make('button','Compare alternatives','primary full');submit.type='submit';
  form.onsubmit=e=>{
    e.preventDefault();output.replaceChildren();calculated=null;
    try{
      const s=decisionSummary(criteria,options),sensitivity=weightSensitivity(criteria,options);
      const details=options.map(o=>({option:o,feasibility:checkFeasibility(limits,o.estimates),risk:riskPriority(o.likelihood,o.impact)}));
      calculated={version:1,goal:goal.value,criteria,options,limits,summary:s,sensitivity,resourceChecks:details.map(d=>({name:d.option.name,feasibility:d.feasibility,risk:d.risk}))};
      output.append(make('h3','Comparison results'),make('p',s.clearLeader?'Highest weighted score even across missing-rating bounds: '+s.clearLeader+'. Check feasibility before acting.':'No unambiguous score leader. Overlapping contenders: '+s.overlapping.join(', ')+'.'));
      for(const r of s.ranked){
        const d=details.find(x=>x.option.name===r.name),card=make('section',undefined,'panel');
        card.append(make('h3',r.name),make('p','Weighted score: '+r.lower.toFixed(1)+'–'+r.upper.toFixed(1)+' / 100 · rated weight: '+r.coverage.toFixed(1)+'%'));
        const bar=make('progress');bar.max=100;bar.value=r.lower;bar.setAttribute('aria-label','Lower weighted score for '+r.name);card.append(bar);
        card.append(make('p','Resource check: '+d.feasibility.status+' · risk priority: '+(d.risk.score===null?'unknown':d.risk.score+'/25 ('+d.risk.level+')')));
        for(const f of d.feasibility.resources)if(f.limit!==null)card.append(make('p',resourceLabels[f.field]+': '+f.status+(f.remaining===null?'':' · remaining '+f.remaining)));
        if(!d.option.evidence.trim())card.append(make('p','No supporting evidence entered.'));
        if(d.risk.level==='high'&&!d.option.mitigation.trim())card.append(make('p','High risk without recorded mitigation. Resolve before acting.'));
        const choose=button('Use in planner',()=>buildPlan(d.option,r,d.feasibility),'primary');
        choose.disabled=d.feasibility.status==='exceeds';card.append(choose);output.append(card);
      }
      const missing=make('details');missing.append(make('summary','Missing evidence ('+s.missing.length+' unrated positive-weight criteria)'));for(const m of s.missing)missing.append(make('p',m.option+' — '+m.criterion+' (weight '+m.weight+')'));output.append(missing);
      const scenarios=make('details');scenarios.append(make('summary','Weight sensitivity (±10 points, one criterion at a time)'));
      for(const x of sensitivity)scenarios.append(make('p',x.criterion+' → '+x.weight+': '+(x.leader||'overlapping: '+x.contenders.join(', '))));output.append(scenarios);
      output.append(button('Export comparison (JSON)',()=>{if(!calculated||!confirm('Export an unencrypted comparison including evidence and estimates?'))return;const blob=new Blob([JSON.stringify(calculated,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='mokshagna-decision.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
    }catch(err){output.append(make('p',err.message,'error'));}
  };
  form.append(field('Decision goal',goal),resources,criteriaArea,optionsArea,submit);section.append(form,output);root.append(section);render();window.addEventListener('life-workspace-change',()=>{goal.value='';criteria=[{name:'Affordability',weight:50},{name:'Expected benefit',weight:50}];options=[initialOption('Option A'),initialOption('Option B')];options.forEach(o=>o.ratings=criteria.map(()=>null));limits={cost:null,days:null,hours:null};resources.querySelectorAll('input').forEach(i=>i.value='');calculated=null;output.replaceChildren();render();});
}
mountDecisionLab();
