import {cleanProjects} from './project-data.mjs';
// Explicit merge preview: conflicting edits and deletions never silently win.
export function compareWorkspaces(local,remote){
 const left=cleanProjects(local),right=cleanProjects(remote),a=new Map(left.map(x=>[x.id,x])),b=new Map(right.map(x=>[x.id,x]));
 const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const localOnly=[],remoteOnly=[],conflicts=[],identical=[];
 for(const p of left){const q=b.get(p.id);if(!q)localOnly.push(p);else if(same(p,q))identical.push(p);else conflicts.push({id:p.id,local:p,remote:q});}
 for(const p of right)if(!a.has(p.id))remoteOnly.push(p);
 return {localOnly,remoteOnly,conflicts,identical};
}
export function mergeWorkspaces(local,remote,choices={}){
 const diff=compareWorkspaces(local,remote);
 if(!choices||typeof choices!=='object'||Array.isArray(choices))throw Error('Invalid conflict choices.');
 const merged=[...diff.identical,...diff.localOnly,...diff.remoteOnly];
 for(const c of diff.conflicts){if(!Object.hasOwn(choices,c.id)||!['local','remote','both'].includes(choices[c.id]))throw Error('Resolve every conflicting project before merging.');
  const choice=choices[c.id];if(choice==='local')merged.push(c.local);else if(choice==='remote')merged.push(c.remote);else{merged.push(c.local,{...c.remote,id:crypto.randomUUID()});}
 }
 return cleanProjects(merged);
}
