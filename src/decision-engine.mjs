// Deterministic weighted decision comparison. Missing ratings remain unknown.
export function compareOptions(criteria, options) {
  if (!Array.isArray(criteria)||criteria.length<1||criteria.length>10||!Array.isArray(options)||options.length<2||options.length>10) throw new Error('Provide 1–10 criteria and 2–10 alternatives.');
  const validName=x=>typeof x==='string'&&x.trim().length>0&&x.length<=200;
  if(criteria.some(c=>!c||!validName(c.name)||!Number.isFinite(c.weight)||c.weight<0||c.weight>100)||new Set(criteria.map(c=>c.name.trim().toLowerCase())).size!==criteria.length) throw new Error('Invalid or duplicate criteria.');
  const total=criteria.reduce((s,c)=>s+c.weight,0);
  if(!total)throw new Error('At least one weight must be positive.');
  if(options.some(o=>!o||!validName(o.name)||!Array.isArray(o.ratings)||o.ratings.length!==criteria.length||o.ratings.some(v=>v!==null&&(!Number.isFinite(v)||v<0||v>10)))||new Set(options.map(o=>o.name.trim().toLowerCase())).size!==options.length)throw new Error('Invalid or duplicate alternatives.');
  return options.map(o=>{
    let lower=0,unknown=0;
    criteria.forEach((c,i)=>{if(o.ratings[i]===null)unknown+=c.weight;else lower+=c.weight*o.ratings[i]/10;});
    return {name:o.name,lower:100*lower/total,upper:100*(lower+unknown)/total,coverage:100*(total-unknown)/total};
  }).sort((a,b)=>b.lower-a.lower);
}
