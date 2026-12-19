export function buildReport(a,locale){
const it=locale==="it",t=(x,y)=>it?x:y;
const keys=["p0","p1","p2","p3","tool0","tool1","tool2","process0","process1","process2","f0","f2","f5","r3","w0"];
if(!["it","en"].includes(locale)||!a||Object.keys(a).length!==15||keys.some(k=>!Object.hasOwn(a,k)))throw Error("Invalid answers");
for(const k of keys){const v=a[k];if(k.startsWith("p")&&!k.startsWith("process")||k.startsWith("tool")){if(typeof v!=="string"||v.length>100||!v.trim())throw Error("Invalid category");}else if(!["unknown","na",0,1,2,3,4].includes(v))throw Error("Invalid response");}
const rules=[
["f0",t("Richieste degli ospiti","Guest requests"),t("Registra ogni richiesta con responsabile e stato. Per una settimana conta quelle rimaste aperte a fine turno.","Record each request with an owner and status. Count open requests at shift end for one week.")],
["f2",t("Duplicazione dei dati","Duplicate data"),t("Mappa i dati inseriti più volte e identifica una fonte unica prima di acquistare altri strumenti.","Map repeated data entry and identify a single source before buying tools.")],
["f5",t("Passaggi di consegne","Handovers"),t("Prova una checklist condivisa con attività aperte, responsabili e scadenze.","Trial a shared checklist with open tasks, owners and deadlines.")],
["w0",t("Carico di lavoro","Workload"),t("Verifica le cause dei prolungamenti dei turni con il personale, senza attribuirle automaticamente alla tecnologia.","Review causes of extended shifts with staff, without automatically attributing them to technology.")]];
const priorities=rules.filter(([k])=>Number.isInteger(a[k])&&a[k]>=2).sort((x,y)=>a[y[0]]-a[x[0]]).slice(0,3).map(([,title,action])=>({title,action}));
return {priorities,summary:priorities.length?t("Le risposte indicano alcune aree da approfondire.","Your answers suggest areas worth reviewing."):t("Non emergono criticità frequenti dalle risposte disponibili. Non è necessariamente utile acquistare altri software.","Available answers do not show frequent issues. Buying more software may not be useful."),limits:t("Autovalutazione di 15 domande, non benchmark né misura del benessere. Le risposte mancanti non sono considerate positive.","15-question self-assessment, not a benchmark or wellbeing measure. Missing answers are not treated as positive.")};
}