import {test} from "node:test"; import assert from "node:assert/strict"; import {alignPositions} from "./portfolio.mjs";
const quotes=Array.from({length:25},(_,i)=>({timestamp:new Date(Date.UTC(2025,0,i+1)).toISOString(),adjclose:100+i,currency:"USD"}));
test("align and weight",()=>{const d=alignPositions([{value:100,currency:"USD"},{value:300,currency:"USD"}],[quotes,quotes]);assert.deepEqual(d.weights,[.25,.75]);assert.equal(d.returns.length,48);});
test("reject missed prices",()=>assert.throws(()=>alignPositions([{value:100,currency:"USD"},{value:300,currency:"USD"}],[quotes,quotes.filter((_,i)=>i!==4)]),/calendars/));
test("reject mixed currencies",()=>assert.throws(()=>alignPositions([{value:100,currency:"USD"},{value:300,currency:"EUR"}],[quotes,quotes])));
