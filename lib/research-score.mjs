export function scoreAssessment(answers,locale="it"){
 if(!Array.isArray(answers)||answers.length!==24||answers.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>4)))throw new Error("Invalid answers");
 if(!["it","en"].includes(locale))throw new Error("Invalid locale");
 const weights=[15,15,25,15,20,10],labels=locale==="it"?["Commerciale","Amministrativa","Operativa","Personale","Integrazione","Governance"]:["Commercial","Administrative","Operations","Workforce","Integration","Governance"];
 const dimensions=labels.map((label,i)=>{const a=answers.slice(i*4,i*4+4).filter(v=>v!==null);return {label,score:a.length?a.reduce((s,v)=>s+v,0)*25/a.length:null,answered:a.length}});
 const weight=dimensions.reduce((s,d,i)=>s+(d.score===null?0:weights[i]),0);
 if(!weight)throw new Error("No applicable answers");
 const score=dimensions.reduce((s,d,i)=>s+(d.score===null?0:d.score*weights[i]),0)/weight;
 return {score,dimensions,gap:dimensions[0].score===null||dimensions[2].score===null?null:dimensions[0].score-dimensions[2].score};
}
