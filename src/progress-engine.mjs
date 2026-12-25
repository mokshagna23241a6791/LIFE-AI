// Local review rules. Completion and verified outcomes are deliberately separate.
export function validCheckpoint(value, stepCount){
  if(value===undefined)return true;
  return Boolean(value&&typeof value==='object'&&['unmeasured','met','not-met'].includes(value.metricStatus)&&Array.isArray(value.blockedSteps)&&value.blockedSteps.length<=stepCount&&new Set(value.blockedSteps).size===value.blockedSteps.length&&Array.from(value.blockedSteps).every(i=>Number.isInteger(i)&&i>=0&&i<stepCount)&&typeof value.reviewedAt==='string'&&value.reviewedAt.length<=30&&Number.isFinite(Date.parse(value.reviewedAt)));
}
export function assessProgress(steps, done, checkpoint){
  if(!Array.isArray(steps)||steps.length<1||steps.length>8||Array.from(steps).some(s=>typeof s!=='string'||!s.trim())||!Array.isArray(done)||Array.from(done).some(i=>!Number.isInteger(i)||i<0||i>=steps.length)||!validCheckpoint(checkpoint,steps.length))throw Error('Invalid project checkpoint.');
  const completed=new Set(done),blocked=new Set(checkpoint?.blockedSteps??[]);
  const remaining=steps.map((_,i)=>i).filter(i=>!completed.has(i));
  const blockers=remaining.filter(i=>blocked.has(i));
  const available=remaining.filter(i=>!blocked.has(i));
  const metricStatus=checkpoint?.metricStatus??'unmeasured';
  let state,nextAction;
  if(blockers.length){state='blocked';nextAction='Resolve the recorded blocker before changing the plan. Recheck prerequisites and constraints.';}
  else if(remaining.length){state='in-progress';nextAction='Review prerequisites and work on: '+steps[available[0]];}
  else if(metricStatus==='met'){state='outcome-reported';nextAction='The outcome was reported as met. Preserve supporting evidence and review before closing.';}
  else if(metricStatus==='not-met'){state='outcome-gap';nextAction='All actions are complete but the target is not met. Diagnose the outcome gap and create a revised plan.';}
  else{state='awaiting-verification';nextAction='All actions are complete. Measure the success criterion and record the evidence.';}
  return {completed:completed.size,total:steps.length,remaining,blockers,available,metricStatus,state,nextAction};
}
