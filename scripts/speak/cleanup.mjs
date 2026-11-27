// Run on a persistent worker every 15s. Do not rely on a browser staying open.
const origin=process.env.APP_URL, secret=process.env.SPEAK_CRON_SECRET;
if(!origin||!secret)throw new Error("APP_URL and SPEAK_CRON_SECRET are required");
let busy=false;
async function cleanup(){if(busy)return;busy=true;try{const response=await fetch(new URL('/api/speak/cleanup',origin),{headers:{Authorization:`Bearer ${secret}`},signal:AbortSignal.timeout(12000)});if(!response.ok)process.stderr.write(`Speak cleanup failed: HTTP ${response.status}\n`);}catch{process.stderr.write('Speak cleanup unavailable; retrying in 15s\n');}finally{busy=false;}}
await cleanup();const timer=setInterval(cleanup,15000);process.once('SIGTERM',()=>{clearInterval(timer);});process.once('SIGINT',()=>{clearInterval(timer);});
