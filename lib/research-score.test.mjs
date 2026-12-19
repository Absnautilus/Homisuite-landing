import {test} from "node:test";import assert from "node:assert/strict";import {scoreAssessment} from "./research-score.mjs";
test("minimum and maximum",()=>{assert.equal(scoreAssessment(Array(24).fill(0)).score,0);assert.equal(scoreAssessment(Array(24).fill(4)).score,100)});
test("weighted operations",()=>{const a=Array(24).fill(0);a.fill(4,8,12);assert.equal(scoreAssessment(a).score,25);assert.equal(scoreAssessment(a).gap,-100)});
test("missing and invalid",()=>{assert.throws(()=>scoreAssessment(Array(24).fill(null)));assert.throws(()=>scoreAssessment(Array(24).fill(5)));const a=Array(24).fill(4);a.fill(null,0,4);assert.equal(scoreAssessment(a).score,100)});
