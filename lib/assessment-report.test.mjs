import test from "node:test";import assert from "node:assert/strict";import {buildReport} from "./assessment-report.mjs";
const a={p0:"Italia",p1:"40–79",p2:"Indipendente",p3:"Direzione",tool0:"PMS",tool1:"Excel",tool2:"Chat",process0:4,process1:4,process2:4,f0:0,f2:0,f5:0,r3:4,w0:0};
test("no invented priority",()=>assert.equal(buildReport(a,"it").priorities.length,0));
test("frequent friction prioritised",()=>assert.equal(buildReport({...a,f0:4,f2:2},"en").priorities[0].title,"Guest requests"));
test("unknown excluded",()=>assert.equal(buildReport({...a,f0:"unknown"},"it").priorities.length,0));
test("reject invalid",()=>assert.throws(()=>buildReport({...a,w0:9},"it")));