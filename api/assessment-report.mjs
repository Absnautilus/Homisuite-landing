import {buildReport} from "../lib/assessment-report.mjs";
export default async function handler(req,res){
res.setHeader("Cache-Control","no-store");
if(req.method!=="POST")return res.status(405).end();
if((process.env.VERCEL_ENV==="production"?process.env.ASSESSMENT_ENABLED!=="true":process.env.RESEARCH_ENABLED!=="true"))return res.status(503).json({error:"Preview only"});
const url=process.env.RESEARCH_SUPABASE_URL,key=process.env.RESEARCH_SUPABASE_KEY,mail=process.env.RESEND_API_KEY,from=process.env.RESEARCH_EMAIL_FROM;
if(!url||!key||!mail||!from)return res.status(503).json({error:"Configuration"});
try{
const b=typeof req.body==="string"?JSON.parse(req.body):req.body;
if(!b||JSON.stringify(b).length>12000||b.website||typeof b.email!=="string"||b.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||b.noticeVersion!=="0.2"||typeof b.marketing!=="boolean")return res.status(400).json({error:"Invalid submission"});
const email=b.email.trim().toLowerCase();
if(process.env.VERCEL_ENV!=="production"&&email!==process.env.RESEARCH_TEST_EMAIL)return res.status(403).json({error:"Preview restricted"});
const report=buildReport(b.answers,b.locale),headers={apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json"};
const saved=await fetch(url+"/rest/v1/rpc/assessment_submit",{method:"POST",headers,body:JSON.stringify({p_email:email,p_locale:b.locale,p_answers:b.answers,p_report:report,p_marketing:b.marketing})});
if(!saved.ok)return res.status(503).json({error:"Storage unavailable"});
const id=await saved.json();if(!id)return res.status(429).json({error:"Try later"});
const it=b.locale==="it",subject=it?"Il profilo operativo del tuo hotel":"Your hotel operations profile";
const lines=[report.summary,(it?'Profilo: ':'Profile: ')+[b.answers.p0,b.answers.p1,b.answers.p2,b.answers.p3].join(' · '),(it?'Strumenti dichiarati: ':'Reported tools: ')+[b.answers.tool0,b.answers.tool1,b.answers.tool2].join(' · '),...report.strengths.map(s=>(it?'Punto di forza: ':'Strength: ')+s),(it?'Risposte disponibili sulle difficoltà: ':'Available friction responses: ')+report.observed+'/4',...report.priorities.map(p=>p.title+": "+p.action),it?"Nei prossimi 30 giorni: scegli un processo, osserva gli errori e verifica i risultati con il personale.":"Next 30 days: choose one workflow, observe errors and review results with staff.",report.limits];
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+mail,"Content-Type":"application/json","Idempotency-Key":"assessment-"+id},body:JSON.stringify({from,to:[email],subject,text:lines.join("\n\n"),html:'<main style="font-family:Arial;color:#16182b;max-width:600px;margin:auto;padding:24px"><p style="color:#7130b9">HOMISUITE / ASSESSMENT</p><h1>'+subject+'</h1>'+lines.map(l=>'<p style="padding:16px;background:#f1f0f8;border-radius:12px">'+esc(l)+'</p>').join("")+'</main>'})});
if(!sent.ok)return res.status(503).json({error:"Delivery unavailable"});
const marked=await fetch(url+"/rest/v1/assessment_leads?id=eq."+encodeURIComponent(id),{method:"PATCH",headers,body:JSON.stringify({delivered_at:new Date().toISOString()})});
if(!marked.ok)return res.status(503).json({error:"Delivery status unavailable"});
return res.status(200).json({ok:true});
}catch{return res.status(400).json({error:"Unable to complete"});}
}