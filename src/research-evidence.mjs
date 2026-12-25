// Source metadata is derived from retrieved evidence, not from AI assertions.
export function encyclopediaSources(data){
 const pages=data?.query?.pages;
 if(!pages||typeof pages!=='object'||Array.isArray(pages))return [];
 const sources=[],seen=new Set();
 for(const p of Object.values(pages)){
  if(sources.length>=4)break;
  if(!p||typeof p.title!=='string'||!p.title.trim()||typeof p.extract!=='string'||!p.extract.trim()||typeof p.fullurl!=='string')continue;
  let u;try{u=new URL(p.fullurl);}catch{continue;}
  if(u.origin!=='https://en.wikipedia.org'||u.username||u.password||!u.pathname.startsWith('/wiki/')||u.pathname.length<=6||u.search||u.hash||seen.has(u.href))continue;
  seen.add(u.href);sources.push({id:'W'+(sources.length+1),title:p.title.trim().slice(0,200),url:u.href,excerpt:p.extract.trim().slice(0,900)});
 }
 return sources;
}
export function responseMetadata(data,sources=[]){
 const choice=data?.choices?.[0],answer=choice?.message?.content;
 if(typeof answer!=='string'||!answer.trim())throw Error('No AI answer returned');
 const finish=choice.finish_reason;
 const partial=finish==='length';
 const allowed=new Set(sources.map(s=>s.id));
 const referenced=[...new Set([...answer.matchAll(/\bW\d+\b/g)].map(m=>m[0]))];
 return {answer,researchUsed:sources.length>0,sources:sources.map(({id,title,url})=>({id,title,url})),partial,referenceWarning:sources.length?(referenced.some(id=>!allowed.has(id))?'unknown-reference':referenced.length?'labels-match':'no-references'):null};
}
