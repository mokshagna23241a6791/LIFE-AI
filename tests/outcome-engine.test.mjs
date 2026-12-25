import test from 'node:test';
import assert from 'node:assert/strict';
import {validOutcome,cleanOutcome,outcomeSummary,appendMeasurement,validRevisionHistory,cleanRevisionHistory,reviseProjectSteps} from '../src/outcome-engine.mjs';
import {cleanProject,projectContext,importBackup} from '../src/project-data.mjs';
const measurement=(value,date='2026-12-25',id='m1')=>({id,date,value,note:'Synthetic measurement'});
const outcome=(over={})=>({unit:'minutes',direction:'decrease',baseline:60,target:30,measurements:[],...over});
const project=(over={})=>({id:'p1',objective:'Reduce processing time',domain:'general',metric:'30 minutes',demo:true,steps:['Measure','Test','Review'],done:[0],...over});
test('legacy projects may omit outcome',()=>assert.equal(validOutcome(undefined),true));
test('valid decrease target',()=>assert.equal(validOutcome(outcome()),true));
test('valid increase target',()=>assert.equal(validOutcome(outcome({direction:'increase',baseline:30,target:60})),true));
for(const [key,value] of [['unit',''],['unit','x'.repeat(81)],['direction','unknown'],['baseline',NaN],['target',Infinity],['baseline','60'],['target',60],['target',90],['measurements',null],['measurements',Array(2)],['measurements',Array.from({length:31},(_,i)=>measurement(40,'2026-12-25','m'+i))]])test('reject invalid outcome '+key+' '+String(value).slice(0,15),()=>assert.equal(validOutcome(outcome({[key]:value})),false));
test('increase target below baseline rejected',()=>assert.equal(validOutcome(outcome({direction:'increase'})),false));
for(const [key,value] of [['id',''],['date','2026-02-30'],['date','2026-13-01'],['date','2026-2-01'],['value','40'],['value',NaN],['value',Infinity],['value',1e13],['note',null],['note','x'.repeat(501)]])test('reject invalid measurement '+key+' '+String(value).slice(0,15),()=>assert.equal(validOutcome(outcome({measurements:[{...measurement(40),[key]:value}]})),false));
test('duplicate measurement id rejected',()=>assert.equal(validOutcome(outcome({measurements:[measurement(40),measurement(30)]})),false));
test('clean strips unknown fields',()=>assert.equal(Object.hasOwn(cleanOutcome(outcome({secret:'fixture'})),'secret'),false));
test('clean strips unknown entry fields',()=>assert.equal(Object.hasOwn(cleanOutcome(outcome({measurements:[{...measurement(40),secret:'fixture'}]})).measurements[0],'secret'),false));
test('unmeasured outcome not achieved',()=>assert.deepEqual(outcomeSummary(outcome()),{state:'unmeasured',latest:null,improvement:null,gap:null,progress:null,met:false}));
for(const [value,improvement,gap,progress,met] of [[60,0,30,0,false],[45,15,15,50,false],[30,30,0,100,true],[15,45,0,150,true],[75,-15,45,-50,false]]){
 test('decrease calculation for '+value,()=>{const x=outcomeSummary(outcome({measurements:[measurement(value)]}));assert.equal(x.improvement,improvement);assert.equal(x.gap,gap);assert.equal(x.progress,progress);assert.equal(x.met,met);});
}
for(const [value,improvement,gap,progress,met] of [[30,0,30,0,false],[45,15,15,50,false],[60,30,0,100,true],[75,45,0,150,true],[15,-15,45,-50,false]]){
 test('increase calculation for '+value,()=>{const x=outcomeSummary(outcome({direction:'increase',baseline:30,target:60,measurements:[measurement(value)]}));assert.equal(x.improvement,improvement);assert.equal(x.gap,gap);assert.equal(x.progress,progress);assert.equal(x.met,met);});
}
test('latest observation by date not insertion order',()=>assert.equal(outcomeSummary(outcome({measurements:[measurement(40,'2026-12-25','a'),measurement(30,'2026-12-24','b')]})).latest.value,40));
test('same date latest insertion wins',()=>assert.equal(outcomeSummary(outcome({measurements:[measurement(40,'2026-12-25','a'),measurement(30,'2026-12-25','b')]})).latest.value,30));
test('append preserves original',()=>{const a=outcome();const b=appendMeasurement(a,measurement(40));assert.equal(a.measurements.length,0);assert.equal(b.measurements.length,1);});
test('append rejects capacity overflow',()=>assert.throws(()=>appendMeasurement(outcome({measurements:Array.from({length:30},(_,i)=>measurement(40,'2026-12-25','m'+i))}),measurement(35))));
test('append rejects duplicate id',()=>assert.throws(()=>appendMeasurement(outcome({measurements:[measurement(40)]}),measurement(35))));
test('project schema preserves measurement',()=>assert.deepEqual(cleanProject(project({outcome:outcome({measurements:[measurement(45)]})})).outcome.measurements,[measurement(45)]));
test('project rejects corrupt measurement',()=>assert.throws(()=>cleanProject(project({outcome:outcome({target:60})}))));
test('backup restores measurement setup',()=>assert.equal(importBackup({version:1,objectives:[project({outcome:outcome()})]},[]).plans[0].outcome.target,30));
test('AI review context includes outcome',()=>assert.equal(projectContext(project({outcome:outcome()})).outcome.target,30));
test('revision preserves unchanged completed step',()=>{const r=reviseProjectSteps(project(),['Measure','New test','Review'],'New facts');assert.deepEqual(r.project.done,[0]);assert.equal(r.project.revisionHistory[0].reason,'New facts');});
test('revision remaps reordered completed step',()=>assert.deepEqual(reviseProjectSteps(project(),['Test','Measure','Review']).project.done,[1]));
test('revision archives removed completed step',()=>{const r=reviseProjectSteps(project(),['Test','Review']);assert.deepEqual(r.removedCompleted,['Measure']);assert.deepEqual(r.project.revisionHistory[0].done,[0]);});
test('revision retains measurements',()=>{const x=outcome({measurements:[measurement(40)]});assert.deepEqual(reviseProjectSteps(project({outcome:x}),['Measure','Review']).project.outcome,x);});
test('revision resets reported metric status',()=>{const r=reviseProjectSteps(project({checkpoint:{metricStatus:'met',blockedSteps:[1],reviewedAt:'2026-12-25T00:00:00.000Z'}}),['Measure','Review','Test']);assert.equal(r.project.checkpoint.metricStatus,'unmeasured');assert.deepEqual(r.project.checkpoint.blockedSteps,[2]);});
test('revision preserves prior plan without mutating it',()=>{const p=project();reviseProjectSteps(p,['Measure','New test']);assert.deepEqual(p.steps,['Measure','Test','Review']);assert.equal(p.revisionHistory,undefined);});
for(const steps of [null,[],[''],['Measure','Measure'],Array(9).fill('a'),['x'.repeat(601)],['Measure','Test','Review'],Array(1)])test('reject ambiguous or invalid revision '+String(steps).slice(0,20),()=>assert.throws(()=>reviseProjectSteps(project(),steps)));
test('revision rejects ambiguous previous steps',()=>assert.throws(()=>reviseProjectSteps(project({steps:['Measure','Measure']}),['New test'])));
test('revision rejects excessive reason',()=>assert.throws(()=>reviseProjectSteps(project(),['New action'],'x'.repeat(501))));
test('revision history preserved in project schema',()=>{const p=cleanProject(reviseProjectSteps(project(),['Measure','New action']).project);assert.equal(p.revisionHistory.length,1);assert.deepEqual(p.revisionHistory[0].done,[0]);});
test('revision history strips unknown properties',()=>{const p=reviseProjectSteps(project(),['New action']).project;assert.equal(Object.hasOwn(cleanRevisionHistory([{...p.revisionHistory[0],secret:'fixture'}])[0],'secret'),false);});
test('invalid archive date rejected',()=>assert.equal(validRevisionHistory([{revisedAt:'bad',reason:'',steps:['x'],done:[]}]),false));
test('invalid archived completion rejected',()=>assert.equal(validRevisionHistory([{revisedAt:'2026-12-25',reason:'',steps:['x'],done:[1]}]),false));
test('full history rejects further revisions',()=>{const v=reviseProjectSteps(project(),['New action']).project.revisionHistory[0];assert.throws(()=>reviseProjectSteps(project({revisionHistory:Array(10).fill(v)}),['Another action']));});
