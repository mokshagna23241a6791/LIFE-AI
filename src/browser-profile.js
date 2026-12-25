// Portable edition. Keep the active key in memory only, never in a cookie or URL.
function portableBackend() {
  const encoder = new TextEncoder();
  const bytes = n => crypto.getRandomValues(new Uint8Array(n));
  let active;
  async function save(plans) {
    if(!active)throw Error('Sign in before saving.');
    if(!Array.isArray(plans)||plans.length>100)throw Error('Invalid saved plans.');
    const {id,key,salt,previous} = active;
    const iv = bytes(12);
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(plans)));
    if(localStorage.getItem(id)!==previous)throw Error('Profile changed. Reopen it first.');
    const stored=JSON.stringify({salt:[...salt],iv:[...iv],data:[...new Uint8Array(encrypted)]});
    localStorage.setItem(id,stored);
    active.previous=stored;
    return {rev:0};
  }
  return async (path,body)=>{
    if(path==='/api/workflow/preview')return preview(body);
    if(path==='/api/budget')return calculateBudget(body);
    if(path==='/api/account/logout'){active=null;return {}}
    if(path==='/api/account/save')return save(body.plans);
    if(!crypto.subtle)throw Error('Open in a secure browser to use profiles. Guest planning is available.');
    if(!['/api/account/register','/api/account/login'].includes(path))throw Error('Unknown local request.');
    if(typeof body?.name!=='string'||typeof body.password!=='string')throw Error('Enter a username and password.');
    const name=body.name.toLowerCase();
    if(path.endsWith('/register')&&(!/^[a-z0-9_-]{3,24}$/.test(name)||body.password.trim().length<12||body.password.length>128))throw Error('Use a 3–24 character username and a 12–128 character password.');
    const id='life-portable-v1:'+name;
    const previous=localStorage.getItem(id);
    if(path.endsWith('/register') && previous)throw Error('That profile exists here. Use Sign in.');
    if(path.endsWith('/login') && !previous)throw Error('No profile here. Create a local account on this device.');
    const record=JSON.parse(previous);
    const salt=record?new Uint8Array(record.salt):bytes(16);
    const material=await crypto.subtle.importKey('raw',encoder.encode(body.password),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    let plans=[];
    if(record){
      try{
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(record.iv)},key,new Uint8Array(record.data));
        plans=JSON.parse(new TextDecoder().decode(plain));
        if(!Array.isArray(plans)||plans.length>100)throw Error('Invalid saved plans.');
      }catch{throw Error('Incorrect password or unreadable profile.')}
    }
    active={id,key,salt,previous};
    if(!record)await save([]);
    return {name,plans,rev:0};
  };
}
