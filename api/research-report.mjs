import {scoreAssessment} from "../lib/research-score.mjs";
import {sendResearchReport} from "../lib/research-mail.mjs";
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST")return res.status(405).end();
 if(process.env.RESEARCH_ENABLED!=="true")return res.status(503).json({error:"Not enabled"});
 const url=process.env.RESEARCH_SUPABASE_URL,key=process.env.RESEARCH_SUPABASE_KEY;
 if(!url||!key)return res.status(503).json({error:"Unavailable"});
 try{
 const b=typeof req.body==="string"?JSON.parse(req.body):req.body;
 if(!b||JSON.stringify(b).length>12000||b.website||typeof b.email!=="string"||b.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||b.noticeVersion!=="0.1"||typeof b.marketing!=="boolean")return res.status(400).json({error:"Invalid submission"});
 if(process.env.VERCEL_ENV==="preview" && b.email.trim().toLowerCase()!==process.env.RESEARCH_TEST_EMAIL)return res.status(403).json({error:"Preview restricted"});
 const result=scoreAssessment(b.answers,b.locale);
 if(result.dimensions.some(d=>d.score===null))return res.status(400).json({error:"Answer at least one question per dimension"});
 const response=await fetch(url+"/rest/v1/rpc/research_submit",{method:"POST",headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json"},body:JSON.stringify({p_email:b.email.trim().toLowerCase(),p_locale:b.locale,p_answers:b.answers,p_scores:result,p_marketing:b.marketing})});
 if(!response.ok)return res.status(503).json({error:"Unable to save"});
 const id=await response.json();
 if(!id)return res.status(429).json({error:"Please try again later"});
 await sendResearchReport({email:b.email,locale:b.locale,score:result.score,dimensions:result.dimensions,marketing:b.marketing,idempotencyKey:"research-"+id});
 return res.status(200).json(result);
 }catch{return res.status(400).json({error:"Unable to complete request"});}
}
