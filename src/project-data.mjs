import {validOutcome,cleanOutcome,validRevisionHistory,cleanRevisionHistory} from './outcome-engine.mjs';
import {validCheckpoint} from './progress-engine.mjs';
const textOk=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const dense=a=>Array.isArray(a)&&Array.from(a).every(v=>v!==undefined);
const kinds=['fact','constraint','preference','decision','hypothesis'];
export function validMemory(memory){
 if(memory===undefined)return true;
 return dense(memory)&&memory.length<=30&&memory.every(m=>m&&textOk(m.id,100)&&kinds.includes(m.kind)&&textOk(m.text,1000)&&typeof m.createdAt==='string'&&m.createdAt.length<=30&&Number.isFinite(Date.parse(m.createdAt)))&&new Set(memory.map(m=>m.id)).size===memory.length;
}
export function validProject(p){
 return Boolean(p&&textOk(p.id,100)&&textOk(p.objective,2400)&&textOk(p.domain,100)&&textOk(p.metric,1000)&&typeof p.demo==='boolean'&&dense(p.steps)&&p.steps.length>=1&&p.steps.length<=8&&p.steps.every(s=>textOk(s,600))&&dense(p.done)&&p.done.every(i=>Number.isInteger(i)&&i>=0&&i<p.steps.length)&&validCheckpoint(p.checkpoint,p.steps.length)&&validMemory(p.memory)&&validOutcome(p.outcome)&&validRevisionHistory(p.revisionHistory)&&(p.executionNotes===undefined||(typeof p.executionNotes==='string'&&p.executionNotes.length<=20000))&&(p.limitations===undefined||(dense(p.limitations)&&p.limitations.length<=11&&p.limitations.every(s=>typeof s==='string'&&s.length<=600))));
}
export function cleanProject(p){
 if(!validProject(p))throw Error('Invalid project data.');
 const clean={id:p.id,objective:p.objective,domain:p.domain,metric:p.metric,demo:p.demo,steps:[...p.steps],done:[...new Set(p.done)],limitations:[...(p.limitations??[])],executionNotes:p.executionNotes??'',memory:(p.memory??[]).map(m=>({id:m.id,kind:m.kind,text:m.text,createdAt:m.createdAt}))};
 if(p.outcome)clean.outcome=cleanOutcome(p.outcome);
 if(p.revisionHistory)clean.revisionHistory=cleanRevisionHistory(p.revisionHistory);
 if(p.checkpoint)clean.checkpoint={metricStatus:p.checkpoint.metricStatus,blockedSteps:[...p.checkpoint.blockedSteps],reviewedAt:p.checkpoint.reviewedAt};
 for(const k of ['createdAt','updatedAt'])if(typeof p[k]==='string'&&p[k].length<=30&&Number.isFinite(Date.parse(p[k])))clean[k]=p[k];
 return clean;
}
export function cleanProjects(plans){
 if(!dense(plans)||plans.length>100)throw Error('Invalid project collection.');
 const result=plans.map(cleanProject);
 if(new Set(result.map(p=>p.id)).size!==result.length)throw Error('Duplicate project IDs.');
 if(new TextEncoder().encode(JSON.stringify(result)).length>1200000)throw Error('Workspace storage limit reached. Export projects before reducing saved data.');
 return result;
}
export function importBackup(value,existing){
 if(!value||value.version!==1)throw Error('Unsupported backup version.');
 const incoming=cleanProjects(Array.isArray(value.objectives)?value.objectives:value.objective?[value.objective]:null);
 const current=cleanProjects(existing),seen=new Set(current.map(p=>p.id));
 const added=incoming.filter(p=>!seen.has(p.id));
 return {plans:cleanProjects([...added,...current]),added:added.length,skipped:incoming.length-added.length};
}
export function projectContext(p,update=''){
 const x=cleanProject(p);
 if(typeof update!=='string'||update.length>8000)throw Error('Review update exceeds 8,000 characters.');
 return {goal:x.objective,steps:x.steps.map((action,i)=>({action,completed:x.done.includes(i)})),metric:x.metric,limitations:x.limitations,recordedEvidence:x.executionNotes,checkpoint:x.checkpoint??null,outcome:x.outcome??null,revisionHistory:x.revisionHistory??[],memory:x.memory.map(({kind,text,createdAt})=>({kind,text,createdAt})),update};
}
