import {scoreAssessment} from "./research-score.mjs";
export function scoreV2({maturity,friction,readiness},locale="it"){
 const valid=(a,n)=>{if(!Array.isArray(a)||a.length!==n||a.some(v=>!(v==="unknown"||v==="na"||(Number.isInteger(v)&&v>=0&&v<=4))))throw new Error("Invalid answers");return a;};
 const metric=(a,n,min)=>{valid(a,n);const observed=a.filter(Number.isInteger);return {score:observed.length>=min?Math.round(observed.reduce((s,v)=>s+v,0)/observed.length*25):null,observed:observed.length,total:n,unknown:a.filter(v=>v==="unknown").length,notApplicable:a.filter(v=>v==="na").length};};
 const coverage=metric(maturity,24,16);
 const dmi=coverage.score===null?null:scoreAssessment(maturity.map(v=>Number.isInteger(v)?v:null),locale);
 return {version:"0.2",maturity:{...coverage,score:dmi?.score??null,dimensions:dmi?.dimensions??[],gap:dmi?.gap??null},friction:metric(friction,8,4),readiness:metric(readiness,6,4)};
}
