import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import pack from '../../mobile/src/data/pilot.json' with {type:'json'};
import {syncResponseSchema} from '../../lib/mobile/schema';
test('native bearer auth syncs word/article/profile/stars once and isolates other accounts',async({request})=>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,key=process.env.SUPABASE_SERVICE_ROLE_KEY!;
 if(!['localhost','127.0.0.1'].includes(new URL(url).hostname))throw new Error('Local test only');
 const users:string[]=[];
 const adminHeaders={apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json'};
 async function createUser(email:string,password:string){const r=await fetch(`${url}/auth/v1/admin/users`,{method:'POST',headers:adminHeaders,body:JSON.stringify({email,password,email_confirm:true})});if(!r.ok)throw new Error('Fixture setup');const user=await r.json() as {id:string};users.push(user.id);return user;}
 async function loginUser(email:string,password:string){const r=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:anon,'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!r.ok)throw new Error('Fixture login');return (await r.json() as {access_token:string}).access_token;}

 try{
  const password=`Test-${randomUUID()}-8x`;
  const email=`native-${randomUUID()}@example.invalid`;
  const created=await createUser(email,password),id=created.id;
  const flagged=await fetch(`${url}/rest/v1/users?id=eq.${id}`,{method:'PATCH',headers:adminHeaders,body:JSON.stringify({auth_provider:'local_pilot'})});expect(flagged.ok).toBe(true);
  const token=await loginUser(email,password);
  const headers={Authorization:`Bearer ${token}`};
  const word=pack.words.find(w=>w.article&&w.pos==='noun'&&!w.pl_only)!;
  const base={session_id:'native-fixture',word_id:word.id,mode:'typing',typing_mode:'lenient',response_ms:1000,created_at:new Date().toISOString(),scheduler_version:'sm2-v1'};
  const wordEvent={...base,id:randomUUID(),kind:'study',answer:`${word.article} ${word.lemma}`},articleEvent={...base,id:randomUUID(),kind:'article',answer:word.article};
  const body={events:[wordEvent,articleEvent],profile:{purpose:'work',level:'zero',minutes_goal:15,completed_at:new Date().toISOString()},daily_goal:20,stars:[{word_id:word.id,saved:true}]};
  const first=await request.post('/api/mobile/sync',{headers,data:body});expect(first.status(),await first.text()).toBe(200);const a=syncResponseSchema.parse(await first.json());
  expect(a.accepted).toHaveLength(2);expect(a.cloud.user_id).toBe(id);expect(a.cloud.profile?.minutes_goal).toBe(15);expect(a.cloud.daily_goal).toBe(20);expect(a.cloud.saved_ids).toContain(word.id);expect(a.cloud.states[0].sm2?.repetitions).toBe(1);expect(a.cloud.article_states[0].box).toBe(2);expect(a.cloud.badges).toContain('mobile-first-answer');
  const second=await request.post('/api/mobile/sync',{headers,data:body});expect(second.status()).toBe(200);const b=syncResponseSchema.parse(await second.json());expect(b.cloud.states).toEqual(a.cloud.states);expect(b.cloud.daily).toEqual(a.cloud.daily);expect(b.cloud.badges).toEqual(a.cloud.badges);
  // Importing an old mistake cannot regress account-owned progress or mint another reward.
  const imported=await request.post('/api/mobile/sync',{headers,data:{events:[{...wordEvent,id:randomUUID(),answer:'wrong',imported_guest:true}]}});expect(imported.status()).toBe(200);const preserved=syncResponseSchema.parse(await imported.json());expect(preserved.cloud.states).toEqual(a.cloud.states);expect(preserved.cloud.daily).toEqual(a.cloud.daily);
  expect((await request.post('/api/mobile/sync',{data:{events:[]}})).status()).toBe(401);
  expect((await request.post('/api/mobile/sync',{headers:{Authorization:'Bearer invalid.token.value'},data:{events:[]}})).status()).toBe(401);
  expect((await request.post('/api/mobile/sync',{headers:{...headers,Origin:'https://evil.example'},data:{events:[]}})).status()).toBe(403);
  expect((await request.post('/api/mobile/sync',{headers,data:{events:[],user_id:randomUUID()}})).status()).toBe(400);
  const otherEmail=`other-${randomUUID()}@example.invalid`;await createUser(otherEmail,password);
  const otherToken=await loginUser(otherEmail,password);
  const deniedId=randomUUID();const response=await request.post('/api/mobile/sync',{headers:{Authorization:`Bearer ${otherToken}`},data:{events:[{...wordEvent,id:deniedId}]}});expect(response.status()).toBe(200);const isolated=syncResponseSchema.parse(await response.json());expect(isolated.cloud.states).toEqual([]);expect(isolated.cloud.saved_ids).toEqual([]);expect(isolated.cloud.badges).toEqual([]);expect(isolated.accepted).toEqual([]);expect(isolated.held).toEqual([deniedId]);
 }finally{for(const id of users)await fetch(`${url}/auth/v1/admin/users/${id}`,{method:'DELETE',headers:adminHeaders});}
});
