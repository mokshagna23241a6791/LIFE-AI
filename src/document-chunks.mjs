export function chunkDocument(text, size=12000){
 if(typeof text!=='string'||!Number.isInteger(size)||size<256)throw new TypeError('Invalid document or chunk size');
 const chunks=[];let start=0;
 while(start<text.length){let end=Math.min(start+size,text.length);if(end<text.length){const boundary=text.lastIndexOf('\n',end-1);if(boundary>=start+Math.floor(size/2))end=boundary+1;else if(/[\uD800-\uDBFF]/.test(text[end-1]))end--;}chunks.push(text.slice(start,end));start=end;}
 return chunks;
}
