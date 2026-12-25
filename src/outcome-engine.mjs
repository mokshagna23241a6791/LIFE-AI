// Measurements are user-reported. Plan completion never proves an outcome.
const amount=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12;
const labelOk=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const dateOk=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00.000Z'))&&new Date(v+'T00:00:00.000Z').toISOString().slice(0,10)===v;
export function validOutcome(value){
 if(value===undefined)return true;
 if(!value||!labelOk(value.unit,80)||!['increase','decrease'].includes(value.direction)||!amount(value.baseline)||!amount(value.target)||!Array.isArray(value.measurements)||value.measurements.length>30)return false;
 if(value.direction==='increase'?value.target<=value.baseline:value.target>=value.baseline)return false;
 const entries=Array.from(value.measurements);
 return entries.every(x=>x&&labelOk(x.id,100)&&dateOk(x.date)&&amount(x.value)&&typeof x.note==='string'&&x.note.length<=500)&&new Set(entries.map(x=>x.id)).size===entries.length;
}
export function cleanOutcome(value){
 if(!validOutcome(value)||value===undefined)throw Error('Invalid measurement setup. Target must be above the baseline for increase, or below for decrease.');
 return {unit:value.unit.trim(),direction:value.direction,baseline:value.baseline,target:value.target,measurements:value.measurements.map(x=>({id:x.id,date:x.date,value:x.value,note:x.note}))};
}
export function outcomeSummary(value){
 const x=cleanOutcome(value);
 const measurements=x.measurements.map((m,i)=>({...m,index:i})).sort((a,b)=>a.date.localeCompare(b.date)||a.index-b.index);
 const latest=measurements.at(-1);
 if(!latest)return {state:'unmeasured',latest:null,improvement:null,gap:null,progress:null,met:false};
 const sign=x.direction==='increase'?1:-1;
 const improvement=sign*(latest.value-x.baseline),needed=sign*(x.target-x.baseline);
 const gap=Math.max(0,sign*(x.target-latest.value)),met=sign*(latest.value-x.target)>=0;
 return {state:met?'reported-target-met':'reported-target-not-met',latest:{id:latest.id,date:latest.date,value:latest.value,note:latest.note},improvement,gap,progress:100*improvement/needed,met};
}
export function appendMeasurement(value,entry){
 const x=cleanOutcome(value);
 if(x.measurements.length>=30)throw Error('Measurement history is full. Export before removing entries.');
 return cleanOutcome({...x,measurements:[...x.measurements,entry]});
}
// Retain completed and blocked steps only if the exact action is unchanged.
// Duplicate text makes matching ambiguous, so refuse instead of guessing.
export function reviseProjectSteps(project,steps){
 if(!project||!Array.isArray(project.steps)||!Array.isArray(project.done)||!Array.isArray(steps)||steps.length<1||steps.length>8||Array.from(steps).some(s=>!labelOk(s,600)))throw Error('Provide 1–8 nonempty actions.');
 const next=steps.map(s=>s.trim()),previous=project.steps;
 if(new Set(next).size!==next.length||new Set(previous).size!==previous.length)throw Error('Duplicate actions make revision ambiguous.');
 if(project.done.some(i=>!Number.isInteger(i)||i<0||i>=previous.length))throw Error('Invalid existing action status.');
 const mapIndices=indices=>indices.map(i=>next.indexOf(previous[i])).filter(i=>i>=0);
 const done=mapIndices(project.done),blocked=mapIndices(project.checkpoint?.blockedSteps??[]).filter(i=>!done.includes(i));
 const removedCompleted=project.done.filter(i=>!next.includes(previous[i])).map(i=>previous[i]);
 const result={...project,steps:next,done,checkpoint:{metricStatus:'unmeasured',blockedSteps:blocked,reviewedAt:new Date().toISOString()}};
 return {project:result,removedCompleted};
}
