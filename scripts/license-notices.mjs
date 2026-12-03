import {execFileSync} from "node:child_process";
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from "node:fs";
import {dirname,join} from "node:path";

const metadata=JSON.parse(execFileSync("cargo",["metadata","--locked","--filter-platform","wasm32-unknown-unknown","--format-version","1"],{encoding:"utf8",maxBuffer:32*1024*1024}));
const fallback={"plotly":"vendor/notices/Plotly-MIT.txt","plotly_derive":"vendor/notices/Plotly-MIT.txt","stochastic-rs-core":"vendor/stochastic-risk/LICENSE","stochastic-rs-distributions":"vendor/stochastic-risk/LICENSE"};
let sections=["Third-party licenses for the WASM dependency graph (includes build-time dependencies conservatively)."];
for(const p of metadata.packages.sort((a,b)=>a.name.localeCompare(b.name)||a.version.localeCompare(b.version))){
  if(p.name==="openrisk-wealthfolio-engine")continue;
  const root=dirname(p.manifest_path);
  const names=readdirSync(root,{withFileTypes:true}).filter(e=>e.isFile()&&/^(licen[cs]e|notice|copying|unlicense)/i.test(e.name)).map(e=>e.name);
  const files=[...new Set([...names.map(n=>join(root,n)),...(p.license_file?[join(root,p.license_file)]:[])])];
  if(!files.length&&fallback[p.name])files.push(fallback[p.name]);
  if(!files.length)throw Error("Missing license for "+p.name+" "+p.version);
  sections.push("\n--- "+p.name+" "+p.version+" ("+p.license+") ---\n"+(p.repository||"")+"\n"+files.map(f=>readFileSync(f,"utf8")).join("\n\n"));
}
mkdirSync("dist/assets/licenses",{recursive:true});
writeFileSync("dist/assets/licenses/THIRD-PARTY-NOTICES.txt",sections.join("\n"),"utf8");
