import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';

// Explicit, append-only migration of the owner's existing internal corpus.
// Never exports accounts/progress, changes licensing, edits lexical text or clears review.
const target = 'lwikngnabxriabjrcnlv';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (new URL(url).hostname !== `${target}.supabase.co` || !process.env.SUPABASE_SERVICE_ROLE_KEY)
  throw new Error('Expected the configured Wortschatz cloud project and server key');
const client = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {persistSession:false, autoRefreshToken:false},
});
function local(table) {
  if (!['words','categories','word_categories','article_rules','word_article_rules','word_proposals'].includes(table)) throw new Error('Table denied');
  return JSON.parse(execFileSync('docker', ['exec','supabase_db_german-vocab','psql','-U','postgres','-d','postgres','-Atc',
    `select coalesce(json_agg(t),'[]'::json) from public.${table} t`], {encoding:'utf8',maxBuffer:16000000}));
}
async function remote(table) {
  const rows=[];
  for(let from=0;;from+=1000) {
    let q=client.from(table).select('*');
    if(table==='word_categories')q=q.order('word_id').order('category_id');
    else if(table==='word_article_rules')q=q.order('word_id').order('rule_id');
    else q=q.order('id');
    const r=await q.range(from,from+999); if(r.error)throw new Error(`${table}: ${r.error.message}`);
    rows.push(...r.data);if(r.data.length<1000)return rows;
  }
}
function stable(x) {
  if(Array.isArray(x))return x.map(stable);
  if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])]));
  return x;
}
function equal(a,b,skip=[]) {
  const filtered=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!skip.includes(k)));
  return JSON.stringify(stable(filtered(a)))===JSON.stringify(stable(filtered(b)));
}
async function insert(table,rows) {
  if(!rows.length)return;
  const r=await client.from(table).insert(rows);
  if(r.error)throw new Error(`${table}: ${r.error.message}`);
}
const data=Object.fromEntries(['words','categories','word_categories','article_rules','word_article_rules','word_proposals'].map(t=>[t,local(t)]));
if(data.word_proposals.length)throw new Error('Proposals require a separately reviewed migration');
if(!data.words.length||data.words.some(w=>w.license_status!=='internal_only'||!['published','needs_review'].includes(w.status)||w.reviewed_by!==null))throw new Error('Unexpected source scope/review/identity');
if(data.article_rules.some(r=>!r.internal_pilot_only||r.reviewed_by))throw new Error('Unexpected rule scope/identity');
const skipWord=['updated_at'];
const existingWords=await remote('words'), existingRules=await remote('article_rules');
for(const [name,existing,source,skip] of [['words',existingWords,data.words,skipWord],['rules',existingRules,data.article_rules,[]]]) {
  const byId=new Map(source.map(x=>[x.id,x]));
  if(existing.some(x=>!byId.has(x.id)||!equal(x,byId.get(x.id),skip)))throw new Error(`${name}: remote differs; refusing overwrite`);
}
const existingCategories=await remote('categories');
const bySlug=new Map(existingCategories.map(x=>[x.slug,x]));
for(const c of data.categories) {
  const old=bySlug.get(c.slug);
  if(old&&!equal(old,c,['id','manage_version']))throw new Error(`Category metadata differs: ${c.slug}`);
}
const summary={target,words:data.words.length,published_internal:data.words.filter(w=>w.status==='published').length,needs_review:data.words.filter(w=>w.status==='needs_review').length,categories:data.categories.length,rules:data.article_rules.length,source_sha256:createHash('sha256').update(JSON.stringify(stable(data))).digest('hex'),applied:false};
if(!process.argv.includes('--apply')) { console.log(JSON.stringify(summary,null,2)); process.exit(0); }
await insert('categories',data.categories.filter(c=>!bySlug.has(c.slug)));
const cats=await remote('categories'), cloudBySlug=new Map(cats.map(c=>[c.slug,c.id]));
const categoryMap=new Map(data.categories.map(c=>[c.id,cloudBySlug.get(c.slug)]));
await insert('words',data.words.filter(w=>!existingWords.some(x=>x.id===w.id)));
const links=data.word_categories.map(l=>({...l,category_id:categoryMap.get(l.category_id)}));
const oldLinks=await remote('word_categories');
await insert('word_categories',links.filter(l=>!oldLinks.some(x=>x.word_id===l.word_id&&x.category_id===l.category_id)));
await insert('article_rules',data.article_rules.filter(r=>!existingRules.some(x=>x.id===r.id)));
const oldRuleLinks=await remote('word_article_rules');
await insert('word_article_rules',data.word_article_rules.filter(l=>!oldRuleLinks.some(x=>x.word_id===l.word_id&&x.rule_id===l.rule_id)));
const after=await remote('words');
if(after.length!==data.words.length||after.some(w=>!equal(w,data.words.find(x=>x.id===w.id),skipWord)))throw new Error('Word conservation check failed');
const {data:visible,error}=await createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}}).from('words').select('id').limit(1);
if(error||visible.length)throw new Error('Anonymous visibility must remain empty');
console.log(JSON.stringify({...summary,applied:true,anonymous_visible_words:0,lexical_values_unchanged:true},null,2));
