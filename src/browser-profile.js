// Portable edition. Keep the active key in memory only, never in a cookie or URL.
function portableBackend() {
  const encoder = new TextEncoder();
  const bytes = n => crypto.getRandomValues(new Uint8Array(n));
  let active;
  function to64(value){let out='';for(let i=0;i<value.length;i+=8192)out+=String.fromCharCode(...value.subarray(i,i+8192));return btoa(out);}
  function fromStored(value,max){if(Array.isArray(value)){if(value.length>max||value.some(v=>!Number.isInteger(v)||v<0||v>255))throw Error('Invalid stored bytes.');return Uint8Array.from(value);}if(typeof value!=='string'||value.length>Math.ceil(max/3)*4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(value)||value.length%4)throw Error('Invalid stored bytes.');const out=Uint8Array.from(atob(value),c=>c.charCodeAt(0));if(out.length>max||to64(out)!==value)throw Error('Invalid stored bytes.');return out;}
  async function save(plans) {
    if(!active)throw Error('Sign in before saving.');
    plans=cleanProjects(plans);
    const profile=active;
    const {id,key,salt,previous} = profile;
    const iv = bytes(12);
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(plans)));
    if(active!==profile||localStorage.getItem(id)!==previous)throw Error('Profile changed. Reopen it first.');
    const stored=JSON.stringify({version:2,salt:to64(salt),iv:to64(iv),data:to64(new Uint8Array(encrypted))});
    localStorage.setItem(id,stored);
    profile.previous=stored;
    return {rev:0};
  }
  return async (path,body)=>{
    if(path==='/api/workflow/preview')return preview(body);
    if(path==='/api/budget')return calculateBudget(body);
    if(path==='/api/account/logout'){active=null;return {}}
    if(path==='/api/account/save')return save(body.plans);
    if(path==='/api/account/delete-device-profile'){if(!active||localStorage.getItem(active.id)!==active.previous)throw Error('Reopen the device profile before deletion.');localStorage.removeItem(active.id);active=null;return {deleted:true};}
    if(!crypto.subtle)throw Error('Open in a secure browser to use profiles. Guest planning is available.');
    if(!['/api/account/register','/api/account/login'].includes(path))throw Error('Unknown local request.');
    if(typeof body?.name!=='string'||typeof body.password!=='string')throw Error('Enter a username and password.');
    const name=body.name.toLowerCase();
    if(!/^[a-z0-9_-]{3,24}$/.test(name)||body.password.trim().length<12||body.password.length>128)throw Error('Use a 3–24 character username and a 12–128 character password.');
    const id='life-portable-v1:'+name;
    const previous=localStorage.getItem(id);
    if(path.endsWith('/register') && previous)throw Error('That profile exists here. Use Sign in.');
    if(path.endsWith('/login') && !previous)throw Error('No profile here. Create a local account on this device.');
    let record,salt,storedIv,storedData;
    try{record=JSON.parse(previous);if(previous&&!record)throw Error();if(record){if(typeof record!=='object'||Array.isArray(record)||!(record.version===undefined||record.version===2))throw Error();salt=fromStored(record.salt,16);storedIv=fromStored(record.iv,12);storedData=fromStored(record.data,1200016);if(salt.length!==16||storedIv.length!==12||storedData.length<16)throw Error();}else salt=bytes(16);}catch{throw Error('Unreadable device profile. Keep your backup and do not overwrite it.');}
    const material=await crypto.subtle.importKey('raw',encoder.encode(body.password),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    let plans=[];
    if(record){
      try{
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:storedIv},key,storedData);
        plans=cleanProjects(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain)));
      }catch{throw Error('Incorrect password or unreadable profile.')}
    }
    if(localStorage.getItem(id)!==previous)throw Error('Profile changed in another tab. Reopen it first.');
    active={id,key,salt,previous};
    if(!record)try{await save([]);}catch(e){active=null;throw e;}
    return {name,plans,rev:0};
  };
}
