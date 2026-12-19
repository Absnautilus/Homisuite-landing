export default async function handler(req,res){
res.setHeader("Cache-Control","no-store");res.setHeader("Referrer-Policy","no-referrer");
if(req.method!=="POST")return res.status(405).end();
const id=req.body?.id;
if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return res.status(400).end();
const key=process.env.RESEARCH_SUPABASE_KEY,url=process.env.RESEARCH_SUPABASE_URL;
if(!key||!url)return res.status(503).end();
try{const response=await fetch(url+"/rest/v1/rpc/research_revoke",{method:"POST",headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json"},body:JSON.stringify({p_id:id})});return res.status(response.ok?200:503).end();}catch{return res.status(503).end();}
}