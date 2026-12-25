// Document ingestion: bounded, local extraction; no document contents sent over the network.
export const DOCUMENT_ACCEPT='.txt,.md,.csv,.json,.log,.xml,.html,.py,.js,.ts,.java,.c,.cpp,.sql,.yaml,.yml,.pdf,.docx,.xlsx';
const textTypes=new Set(DOCUMENT_ACCEPT.split(',').slice(0,-3));
export function documentType(name,size){
 if(typeof name!=='string'||!Number.isSafeInteger(size)||size<1)throw Error('Choose a nonempty file.');
 const ext=name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
 if(!ext||!DOCUMENT_ACCEPT.split(',').includes(ext))throw Error('Unsupported file format. Choose text, PDF, DOCX or XLSX.');
 if(size>(textTypes.has(ext)?120000:5000000))throw Error('File exceeds the current limit (120 KB text; 5 MB PDF/Office).');
 return ext;
}
export function safeFileName(name){return String(name).replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,200);}
export function checkedDocumentText(text){
 if(typeof text!=='string'||!text.trim())throw Error('No readable text found. Scanned PDFs require OCR, which is not supported.');
 if(text.length>180000||new TextEncoder().encode(text).length>360000)throw Error('Extracted text exceeds processing capacity. Split the document; no text has been silently truncated.');
 if(text.includes('\u0000'))throw Error('Binary or invalid text content.');
 return text;
}
export function safeXmlSource(text){
 if(typeof text!=='string'||/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Unsafe XML declarations are not supported.');
 return text;
}
export function officeEntryFilter(ext){
 let total=0,count=0;
 return entry=>{
  const name=entry.name;
  const selected=ext==='.docx'?name==='word/document.xml':/^(xl\/sharedStrings\.xml|xl\/workbook\.xml|xl\/_rels\/workbook\.xml\.rels|xl\/worksheets\/sheet\d+\.xml)$/.test(name);
  if(!selected)return false;
  if(!Number.isSafeInteger(entry.originalSize)||entry.originalSize<0||entry.originalSize>4000000||++count>100||(total+=entry.originalSize)>10000000)throw Error('Office archive exceeds safe extraction limits.');
  return true;
 };
}
function xml(bytes){
 const source=safeXmlSource(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 const doc=new DOMParser().parseFromString(source,'application/xml');
 if(doc.getElementsByTagName('parsererror').length||doc.getElementsByTagNameNS('*','parsererror').length)throw Error('Invalid Office XML.');
 return doc;
}
const nodes=(root,name)=>Array.from(root.getElementsByTagNameNS('*',name));
const nodeText=(root,name)=>nodes(root,name).map(n=>n.textContent??'').join('');
function officeText(files,ext){
 if(ext==='.docx'){
  if(!files['word/document.xml'])throw Error('Word document body missing.');
  const doc=xml(files['word/document.xml']);
  const paragraphs=nodes(doc,'p').map(p=>nodes(p,'t').map(t=>t.textContent??'').join('')).filter(v=>v.trim());
  if(!paragraphs.length)throw Error('No readable Word body text found. Images and scanned content are not supported.');
  return 'Word document body (paragraph text only; images, headers, footnotes and layout not extracted):\n'+paragraphs.join('\n');
 }
 const shared=files['xl/sharedStrings.xml']?nodes(xml(files['xl/sharedStrings.xml']),'si').map(n=>nodeText(n,'t')):[];
 const names=Object.keys(files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 if(!names.length)throw Error('No supported worksheets found.');
 let out='Spreadsheet cells (worksheet XML order; formulas are not recalculated, displayed formats may differ):\n',cells=0,values=0;
 for(const name of names){
  out+='\n['+name+']\n';
  const doc=xml(files[name]);
  for(const c of nodes(doc,'c')){
   if(++cells>25000)throw Error('Spreadsheet cell limit reached. Split the workbook.');
   const raw=nodes(c,'v')[0]?.textContent??'',type=c.getAttribute('t'),formula=nodes(c,'f')[0]?.textContent;
   let value=raw;
   if(type==='s'){const idx=Number(raw);if(!/^\d+$/.test(raw)||!Number.isSafeInteger(idx)||idx>=shared.length)throw Error('Invalid spreadsheet shared string.');value=shared[idx];}
   else if(type==='inlineStr')value=nodeText(c,'t');
   else if(type==='b')value=raw==='1'?'TRUE':raw==='0'?'FALSE':raw;
   if(value!==''||formula){values++;out+=(c.getAttribute('r')||'cell')+': '+JSON.stringify(value)+(formula?' [formula: '+JSON.stringify(formula)+']':'')+'\n';}
   if(out.length>180000)throw Error('Extracted spreadsheet exceeds processing capacity. Split the workbook.');
  }
 }
 if(!values)throw Error('No readable spreadsheet cells found.');
 return out;
}
export async function extractDocument(file){
 const ext=documentType(file.name,file.size);
 if(textTypes.has(ext))return checkedDocumentText(await file.text());
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(ext==='.pdf'){
  if(new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')throw Error('Invalid PDF header.');
  const pdfjs=await import('/vendor/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.mjs';
  const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,stopAtErrors:true,cMapUrl:'/vendor/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/standard_fonts/',wasmUrl:'/vendor/wasm/'});
  const timer=setTimeout(()=>task.destroy().catch(()=>{}),25000);
  try{
   const pdf=await task.promise;
   if(pdf.numPages>100)throw Error('PDF exceeds 100 pages. Split it into smaller PDFs.');
   let text='',readable=0,empty=[];
   for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i);const content=await page.getTextContent();
    const line=content.items.map(item=>typeof item.str==='string'?item.str+(item.hasEOL?'\n':' '):'').join('');
    if(line.trim())readable++;else empty.push(i);
    text+='\n[Page '+i+']\n'+line;page.cleanup();
    if(text.length>180000)throw Error('Extracted PDF text exceeds processing capacity. Split the PDF.');
   }
   if(!readable)throw Error('No selectable PDF text found. OCR is not supported.');
   if(empty.length)text+='\nPages without readable text: '+empty.join(', ')+'. Images and scans were not extracted.';
   return checkedDocumentText(text);
  }finally{clearTimeout(timer);await task.destroy().catch(()=>{});}
 }
 if(bytes[0]!==0x50||bytes[1]!==0x4b)throw Error('Invalid Office archive.');
 const {unzipSync}=await import('/vendor/fflate.mjs');
 const files=unzipSync(bytes,{filter:officeEntryFilter(ext)});
 let total=0;for(const content of Object.values(files)){total+=content.length;if(total>10000000)throw Error('Office archive exceeds extraction capacity.');}
 return checkedDocumentText(officeText(files,ext));
}
