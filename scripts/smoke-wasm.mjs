import fs from "node:fs";
import assert from "node:assert/strict";
const bytes=fs.readFileSync("dist/assets/openrisk.wasm");
assert(bytes.length <= 5*1024*1024, "WASM exceeds host asset limit");
const module=await WebAssembly.compile(bytes);
assert.deepEqual(WebAssembly.Module.imports(module),[], "Unexpected WASM imports");
const {exports:e}=await WebAssembly.instantiate(module);
e.reset();
assert.equal(e.push_weight(.5),1);assert.equal(e.push_weight(.5),1);
for(let i=0;i<100;i++){assert.equal(e.push_return((i-50)/1000),1);assert.equal(e.push_return((i-50)/500),1);}
assert.equal(e.run(.95),1);
assert(Number.isFinite(e.metric(0)));
assert(e.metric(2)>=e.metric(1));
assert(Math.abs(e.metric(3)+e.metric(4)-1)<1e-8);
console.log("WASM smoke test passed");
