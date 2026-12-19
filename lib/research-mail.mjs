// Server-side only. Never import into browser scripts.
export async function sendResearchReport({email,locale,score,dimensions,idempotencyKey}) {
  const key=process.env.RESEND_API_KEY, from=process.env.RESEARCH_EMAIL_FROM;
  if(!key||!from) throw new Error("Mail configuration missing");
  if(typeof email!=="string"||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid recipient");
  if(!Number.isFinite(score)||score<0||score>100||!Array.isArray(dimensions)||dimensions.length!==6||dimensions.some(d=>typeof d.label!=="string"||!Number.isFinite(d.score)||d.score<0||d.score>100)) throw new Error("Invalid report");
  if(typeof idempotencyKey!=="string"||!idempotencyKey) throw new Error("Missing delivery identifier");
  const it=locale==="it";
  const subject=it?"Il tuo profilo di maturità digitale | Homisuite Research":"Your digital maturity profile | Homisuite Research";
  const tips=it?["Verifica la sincronizzazione delle tariffe e delle disponibilità.","Riduci la duplicazione dei dati amministrativi.","Centralizza richieste, responsabilità e passaggi di consegne.","Rendi turni e procedure accessibili a tutto il personale.","Mappa le integrazioni e riduci le trascrizioni manuali.","Definisci indicatori, responsabilità e revisioni periodiche."]:["Review rate and availability synchronization.","Reduce duplicate administrative data entry.","Centralize requests, ownership and shift handovers.","Make schedules and procedures accessible to all staff.","Map integrations and reduce manual transcription.","Define metrics, ownership and periodic reviews."];
  const priorities=dimensions.map((d,i)=>({...d,tip:tips[i]})).sort((a,b)=>a.score-b.score).slice(0,3);
  const text=[it?"Il tuo punteggio complessivo":"Your overall score",Math.round(score)+"/100","",...dimensions.map(d=>d.label+": "+Math.round(d.score)+"/100"),"",it?"Tre priorità consigliate":"Three suggested priorities",...priorities.map(d=>d.label+": "+d.tip),"",it?"Divario commerciale-operativo":"Commercial-operations gap",Math.round(dimensions[0].score-dimensions[2].score)+" pts","",it?"Questo report è un'autovalutazione, non un benchmark di settore.":"This report is a self-assessment, not an industry benchmark.","Homisuite Research"].join("\n");
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":idempotencyKey},body:JSON.stringify({from,to:[email],subject,text})});
  if(!response.ok) throw new Error("Report delivery failed: "+response.status);
  const result=await response.json();
  if(!result.id) throw new Error("Missing delivery ID");
  return result.id;
}
