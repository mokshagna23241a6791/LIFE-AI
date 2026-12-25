// Quantitative tools: explicit assumptions, finite values and integer paise.
function number(v,min,max,label){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid '+label+'.');return v;}
function money(v,label){return Math.round(number(v,0,1e10,label)*100);}
export function businessEconomics({price,unitCost,fixedCost,units}){
 const p=money(price,'price'),c=money(unitCost,'unit cost'),f=money(fixedCost,'fixed cost'),n=number(units,0,1e6,'units');
 if(!Number.isInteger(n))throw Error('Units must be whole numbers.');
 const contribution=p-c,revenue=p*n,variable=c*n,profit=revenue-variable-f;
 if(![revenue,variable,profit].every(Number.isSafeInteger))throw Error('Amounts exceed calculation capacity.');
 return {revenue:revenue/100,variableCost:variable/100,profit:profit/100,contribution:contribution/100,breakEvenUnits:contribution>0?Math.ceil(f/contribution):null,marginPercent:revenue?100*profit/revenue:null};
}
export function savingsProjection({initial,monthly,target}){
 const a=money(initial,'initial savings'),m=money(monthly,'monthly savings'),t=money(target,'target');
 return {remaining:Math.max(0,t-a)/100,months:a>=t?0:m>0?Math.ceil((t-a)/m):null,after12Months:(a+12*m)/100};
}
export function studyCapacity({availableHours,days,topics,reviewPercent}){
 const h=number(availableHours,0,24,'daily hours'),d=number(days,1,366,'days'),n=number(topics,1,1000,'topics'),p=number(reviewPercent,0,100,'review allocation');
 if(!Number.isInteger(d)||!Number.isInteger(n))throw Error('Days and topics must be whole numbers.');
 const total=h*d,review=total*p/100;
 return {totalHours:total,reviewHours:review,learningHours:total-review,hoursPerTopic:(total-review)/n};
}
export function skillCoverage(requirements){
 if(!Array.isArray(requirements)||requirements.length<1||requirements.length>100)throw Error('Enter 1–100 skills.');
 const seen=new Set(),missing=[],unknown=[];let verified=0;
 for(const x of requirements){if(!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>100||!['verified','missing','unknown'].includes(x.status))throw Error('Invalid skill.');
 const key=x.name.trim().toLowerCase();if(seen.has(key))throw Error('Duplicate skill.');seen.add(key);
 if(x.status==='verified')verified++;else if(x.status==='missing')missing.push(x.name);else unknown.push(x.name);}
 return {verified,total:requirements.length,coverage:100*verified/requirements.length,missing,unknown};
}
export function objectiveSearch(projects,query){
 if(!Array.isArray(projects)||typeof query!=='string'||query.length>200)throw Error('Invalid search.');
 const tokens=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return projects.filter(p=>{const source=[p.objective,p.domain,p.metric,...(p.steps??[]),p.executionNotes,...(p.memory??[]).map(m=>m.text)].join(' ').toLowerCase();return tokens.every(t=>source.includes(t));});
}
export function nextActionQueue(projects){
 if(!Array.isArray(projects)||projects.length>100)throw Error('Invalid projects.');
 return projects.flatMap(p=>{const done=new Set(p.done),blocked=new Set(p.checkpoint?.blockedSteps??[]);const index=p.steps.findIndex((_,i)=>!done.has(i));return index<0?[]:[{id:p.id,objective:p.objective,action:blocked.has(index)?'Resolve blocker before continuing: '+p.steps[index]:p.steps[index],index}];});
}
