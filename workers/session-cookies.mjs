// Cookie transport for the server-only Supabase session flow.
const names={access:'__Host-life-access',refresh:'__Host-life-refresh'};
const patterns={access:/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/,refresh:/^[A-Za-z0-9_-]{8,2048}$/};
export function readSessionCookies(header){
 const result={access:null,refresh:null};
 for(const kind of Object.keys(names)){
  const matches=(typeof header==='string'?header:'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(names[kind]+'='));
  if(matches.length!==1)continue;
  const value=matches[0].slice(names[kind].length+1);
  if(value.length<=3500&&patterns[kind].test(value))result[kind]=value;
 }
 return result;
}
function cookie(kind,value,age){
 if(value&&(!patterns[kind].test(value)||value.length>3500))throw Error('Invalid session cookie.');
 return names[kind]+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
}
export function sessionCookies(session){
 if(!session||!Number.isSafeInteger(session.expiresIn)||session.expiresIn<1||session.expiresIn>86400||!session.accessToken||!session.refreshToken)throw Error('Invalid session.');
 return [cookie('access',session.accessToken,session.expiresIn),cookie('refresh',session.refreshToken,2592000)];
}
export function clearSessionCookies(){return [cookie('access','',0),cookie('refresh','',0)];}
export function withSessionCookies(response,cookies){
 const headers=new Headers(response.headers);
 headers.set('Cache-Control','private, no-store');
 for(const value of cookies)headers.append('Set-Cookie',value);
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
