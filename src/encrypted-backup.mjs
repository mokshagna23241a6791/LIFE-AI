import {cleanProjects} from './project-data.mjs';
const backupFormat='mokshagna-encrypted-backup-v1',iterations=600000;
function encode64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}
function decode64(s,max){if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error('Invalid encrypted backup encoding.');const b=Uint8Array.from(atob(s),x=>x.charCodeAt(0));if(b.length>max||encode64(b)!==s)throw Error('Invalid encrypted backup encoding.');return b;}
function passphrase(value){if(typeof value!=='string'||value.length<12||value.length>256||value.trim().length<12)throw Error('Use a backup passphrase of 12–256 characters.');return value;}
async function backupKey(password,salt){
 if(!globalThis.crypto?.subtle)throw Error('Encryption requires a secure browser.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(passphrase(password)), 'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function encryptBackup(plans,password){
 const payload=new TextEncoder().encode(JSON.stringify(cleanProjects(plans))),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await backupKey(password,salt);
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(backupFormat)},key,payload));
 return {format:backupFormat,kdf:'PBKDF2-SHA256',iterations,cipher:'AES-256-GCM',salt:encode64(salt),iv:encode64(iv),data:encode64(ciphertext)};
}
export function cleanEncryptedEnvelope(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||value.format!==backupFormat||value.kdf!=='PBKDF2-SHA256'||value.iterations!==iterations||value.cipher!=='AES-256-GCM')throw Error('Unsupported encrypted backup format.');
 const salt=decode64(value.salt,16),iv=decode64(value.iv,12),data=decode64(value.data,1200016);
 if(salt.length!==16||iv.length!==12||data.length<16)throw Error('Invalid encrypted backup.');
 return {format:backupFormat,kdf:'PBKDF2-SHA256',iterations,cipher:'AES-256-GCM',salt:value.salt,iv:value.iv,data:value.data};
}
export async function decryptBackup(value,password){
 const envelope=cleanEncryptedEnvelope(value);
 const salt=decode64(envelope.salt,16),iv=decode64(envelope.iv,12),data=decode64(envelope.data,1200016);
 const key=await backupKey(password,salt);
 let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(backupFormat)},key,data);}catch{throw Error('Incorrect passphrase or damaged backup.');}
 return cleanProjects(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain)));
}
