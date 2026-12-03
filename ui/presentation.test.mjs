import {test} from "node:test";
import assert from "node:assert/strict";
import {percent,money,contributionScale,riskTotal} from "./presentation.mjs";
test("signed risk contribution",()=>{const s=contributionScale([.5,.5],[1.2,-.2]);assert(s.zero>0);assert.equal(s.bar(-.2).left,0);assert(Math.abs(s.bar(1.2).left+s.bar(1.2).width-100)<1e-9);assert.equal(riskTotal([1.2,-.2]),1);});
test("unavailable values",()=>{assert.equal(percent(NaN),"N/A");assert.equal(contributionScale([1],[NaN]).bar(NaN),null);assert(Number.isNaN(riskTotal([NaN])));});
test("money and percentage formatting",()=>{assert.equal(money(569.52,"USD"),"$569.52");assert.equal(percent(.1785),"17.85%");});
