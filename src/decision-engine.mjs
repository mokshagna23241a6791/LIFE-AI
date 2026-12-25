// Deterministic decision comparison. Scores are user judgements, not probabilities.
const nameOk=v=>typeof v==='string'&&v.trim().length>0&&v.length<=200;
const dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>Object.hasOwn(a,i)).every(Boolean);
const uniqueNames=a=>new Set(a.map(x=>x.name.trim().toLowerCase())).size===a.length;
export function compareOptions(criteria, options) {
  if (!dense(criteria)||criteria.length<1||criteria.length>10||!dense(options)||options.length<2||options.length>10) throw new Error('Provide 1–10 criteria and 2–10 alternatives.');
  if(criteria.some(c=>!c||!nameOk(c.name)||!Number.isFinite(c.weight)||c.weight<0||c.weight>100)||!uniqueNames(criteria)) throw new Error('Invalid or duplicate criteria.');
  const total=criteria.reduce((s,c)=>s+c.weight,0);
  if(!total)throw new Error('At least one weight must be positive.');
  if(options.some(o=>!o||!nameOk(o.name)||!dense(o.ratings)||o.ratings.length!==criteria.length||o.ratings.some(v=>v!==null&&(!Number.isFinite(v)||v<0||v>10)))||!uniqueNames(options))throw new Error('Invalid or duplicate alternatives.');
  return options.map(o=>{
    let lower=0,unknown=0;
    criteria.forEach((c,i)=>{if(o.ratings[i]===null)unknown+=c.weight;else lower+=c.weight*o.ratings[i]/10;});
    return {name:o.name,lower:100*lower/total,upper:100*(lower+unknown)/total,coverage:100*(total-unknown)/total};
  }).sort((a,b)=>b.lower-a.lower);
}
export function decisionSummary(criteria,options){
  const ranked=compareOptions(criteria,options);
  const strongest=ranked[0];
  const clear=ranked.slice(1).every(x=>strongest.lower>x.upper+1e-9);
  const overlapping=ranked.filter(x=>x.upper>=strongest.lower-1e-9).map(x=>x.name);
  const missing=options.flatMap(o=>criteria.flatMap((c,i)=>c.weight>0&&o.ratings[i]===null?[{option:o.name,criterion:c.name,weight:c.weight}]:[])).sort((a,b)=>b.weight-a.weight);
  return {ranked,clearLeader:clear?strongest.name:null,overlapping,missing};
}
export function weightSensitivity(criteria,options){
  compareOptions(criteria,options);
  return criteria.flatMap((c,i)=>[-10,10].flatMap(delta=>{
    const changed=criteria.map((x,j)=>({...x,weight:j===i?Math.max(0,Math.min(100,x.weight+delta)):x.weight}));
    if(changed[i].weight===c.weight||!changed.some(x=>x.weight>0))return [];
    const s=decisionSummary(changed,options);
    return [{criterion:c.name,weight:changed[i].weight,leader:s.clearLeader,contenders:s.overlapping}];
  }));
}
export function checkFeasibility(limits, estimates){
  const fields=['cost','days','hours'];
  const out=fields.map(field=>{
    const limit=limits?.[field]??null,estimate=estimates?.[field]??null;
    for(const n of [limit,estimate])if(n!==null&&(!Number.isFinite(n)||n<0))throw Error('Resource limits and estimates must be non-negative numbers or unknown.');
    return {field,limit,estimate,status:limit===null?'not-constrained':estimate===null?'unknown':estimate>limit?'exceeds':'within',remaining:limit===null||estimate===null?null:limit-estimate};
  });
  return {status:out.some(x=>x.status==='exceeds')?'exceeds':out.some(x=>x.status==='unknown')?'unknown':out.some(x=>x.status==='within')?'within':'not-constrained',resources:out};
}
export function riskPriority(likelihood,impact){
  for(const n of [likelihood,impact])if(n!==null&&(!Number.isInteger(n)||n<1||n>5))throw Error('Risk ratings must be integers from 1 to 5 or unknown.');
  if(likelihood===null||impact===null)return {score:null,level:'unknown'};
  const score=likelihood*impact;
  return {score,level:score>=15?'high':score>=6?'medium':'low'};
}
