import {createHash} from 'node:crypto';
// Trusted build-time HTML only. Hash exact script bodies after all bundling.
export function buildContentPolicy(html){
 if(typeof html!=='string'||!html.includes('<head>'))throw Error('Invalid portable HTML.');
 if(/<script\b[^>]*\bsrc\s*=/i.test(html)||/<[^>]+\son[a-z]+\s*=/i.test(html))throw Error('Unexpected external script or inline event handler.');
 const hashes=[...new Set([...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>"'sha256-"+createHash('sha256').update(m[1].replace(/\r\n?/g,'\n')).digest('base64')+"'"))];
 if(!hashes.length)throw Error('No bundled scripts found.');
 return ["default-src 'none'","script-src 'self' 'wasm-unsafe-eval' "+hashes.join(' '),"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self' data:","connect-src 'self'","worker-src 'self' blob:","media-src 'self' blob:","object-src 'none'","base-uri 'none'","form-action 'self'"].join('; ');
}
export function securePortableHtml(html){
 if(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["']/i.test(html))throw Error('Content policy already present.');
 const policy=buildContentPolicy(html);
 return html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+policy+'">');
}
