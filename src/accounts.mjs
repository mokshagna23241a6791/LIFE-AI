import {cleanProjects} from './project-data.mjs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdirSync} from 'node:fs';
const derive=promisify(scrypt);
const random=()=>randomBytes(32).toString('hex');

export function accounts(file){
  if(!file) mkdirSync('private-data',{recursive:true,mode:0o700});
  const db=new DatabaseSync(file || 'private-data/accounts.sqlite');
  db.exec("CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT,digest BLOB,plans TEXT DEFAULT '[]',rev INTEGER DEFAULT 0)");
  const sessions=new Map();
  let attempts=0, reset=0;
  async function handle(req,res,path,body,send){
    const reply=(code,obj)=>send(res,code,obj);
    const fail=(code,message)=>reply(code,{error:{message}});
    const key=req.headers.cookie?.match(/(?:^|; *)life=([a-f0-9]{64})(?:;|$)/)?.[1];
    const now=Date.now();
    for(const [id,v] of sessions) if(v.until<=now)sessions.delete(id);
    const user=sessions.get(key)?.name;
    const cookie=(value,age)=>res.setHeader('Set-Cookie', 'life='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(process.env.LIFE_ORIGIN?.startsWith('https://')?'; Secure':''));
    if(path==='session'){
      if(!user)return reply(200,{name:null});
      const row=db.prepare('SELECT plans,rev FROM users WHERE name=?').get(user);
      return reply(200,{name:user,plans:JSON.parse(row.plans),rev:row.rev});
    }
    if(path==='logout'){
      sessions.delete(key);cookie('',0);return reply(200,{ok:true});
    }
    if(path==='save'){
      if(!user||user!==body?.name)return fail(401,'Sign in again.');
      const {rev}=body;let plans;
      if(!Number.isSafeInteger(rev))return fail(400,'Invalid revision.');
      try{plans=cleanProjects(body.plans);}catch{return fail(400,'Invalid plans or storage limit exceeded.');}
      const saved=db.prepare('UPDATE users SET plans=?,rev=rev+1 WHERE name=? AND rev=?').run(JSON.stringify(plans),user,rev);
      return saved.changes?reply(200,{rev:rev+1}):fail(409,'Reload to see the latest version.');
    }
    if(!['register','login'].includes(path))return fail(404,'Unknown request.');
    if(now>=reset){reset=now+60000;attempts=0;}
    if(++attempts>15)return fail(429,'Try again in one minute.');
    const name=typeof body?.name==='string'?body.name.trim().toLowerCase():'';
    const password=body?.password;
    if(!/^[a-z0-9_-]{3,24}$/.test(name)||typeof password!=='string'||password.trim().length<12||password.length>128)
      return fail(400,'Use a 3–24 character username and a 12–128 character password.');
    const existing=db.prepare('SELECT salt,digest FROM users WHERE name=?').get(name);
    const salt=existing?.salt??random();
    const digest=await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:67108864});
    if(path==='register'){
      if(!db.prepare('INSERT OR IGNORE INTO users(name,salt,digest) VALUES(?,?,?)').run(name,salt,digest).changes)
        return fail(409,'Choose another username.');
    }else if(!existing||!timingSafeEqual(existing.digest,digest))return fail(401,'Incorrect username or password.');
    sessions.delete(key);
    const token=random();
    sessions.set(token,{name,until:now+28800000});
    cookie(token,28800);
    reply(200,{name});
  }
  return {handle,close:()=>db.close()};
}
