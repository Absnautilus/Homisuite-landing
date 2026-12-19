export default async function handler(req,res){
res.setHeader("Cache-Control","no-store");res.setHeader("Referrer-Policy","no-referrer");
const body=typeof req.body==="string"?Object.fromEntries(new URLSearchParams(req.body)):req.body;
const id=req.method==="GET"?req.query?.id:body?.id;
if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return res.status(400).end();
if(req.method==="GET"){res.setHeader("Content-Type","text/html; charset=utf-8");return res.status(200).end('<!doctype html><html lang="it"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homisuite Research</title><body style="font:18px Arial;max-width:560px;margin:60px auto;padding:24px"><h1>Homisuite Research</h1><p>Conferma la disiscrizione / Confirm unsubscribe</p><form method="post"><input type="hidden" name="id" value="'+id+'"><button type="submit">Disiscrivimi / Unsubscribe</button></form></body></html>');}
if(req.method!=="POST")return res.status(405).end();
const key=process.env.RESEARCH_SUPABASE_KEY,url=process.env.RESEARCH_SUPABASE_URL;
if(!key||!url)return res.status(503).end();
try{const response=await fetch(url+"/rest/v1/rpc/research_revoke",{method:"POST",headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json"},body:JSON.stringify({p_id:id})});return res.status(response.ok?200:503).end(response.ok?"Disiscrizione completata / Unsubscribed":"Please retry");}catch{return res.status(503).end();}
}