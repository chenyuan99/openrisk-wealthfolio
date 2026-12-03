import React, {useEffect,useState} from "react";
import {alignPositions} from "./portfolio.mjs";
import {percent,money,contributionScale,riskTotal} from "./presentation.mjs";

async function analyze(ctx,accountId,confidence) {
  const holdings=await ctx.api.portfolio.getHoldings(accountId);
  const positions=holdings.map(h=>{
    if(!h.instrument?.id || h.localCurrency!==h.baseCurrency || h.holdingType==="CASH") throw Error("MVP requires invested, single-base-currency securities only; cash and FX support pending");
    return {id:h.instrument.id,label:h.instrument.symbol??h.instrument.id,value:h.marketValue.base,currency:h.baseCurrency};
  });
  const histories=await Promise.all(positions.map(p=>ctx.api.quotes.getHistory(p.id)));
  const data=alignPositions(positions,histories);
  const blob=await ctx.assets.getBlob("dist/assets/openrisk.wasm");
  const {instance}=await WebAssembly.instantiate(await blob.arrayBuffer(),{});
  const e=instance.exports; e.reset();
  for(const w of data.weights) if(!e.push_weight(w)) throw Error("Invalid weight");
  for(const r of data.returns) if(!e.push_return(r)) throw Error("Invalid return");
  if(!e.run(confidence)) throw Error("Risk calculation rejected input");
  return {...data,positions,vol:e.metric(0),var:e.metric(1),es:e.metric(2),risk:positions.map((_,i)=>e.metric(i+3))};
}

const C={bg:"var(--background, Canvas)",card:"var(--card, Canvas)",ink:"var(--foreground, CanvasText)",muted:"var(--muted-foreground, GrayText)",border:"var(--border, #a0a0a055)",accent:"var(--primary, CanvasText)",accentBg:"var(--muted, #80808015)",orange:"var(--muted-foreground, GrayText)",red:"#b76b70",blue:"var(--chart-1, #6782ac)",slate:"#9da4ae",track:"var(--muted, #80808020)",primaryText:"var(--primary-foreground, Canvas)"};
const card={background:C.card,border:"1px solid "+C.border,borderRadius:14,padding:16,minWidth:0,boxShadow:"0 1px 2px rgba(0,0,0,.025)"};
const label={fontSize:12,fontWeight:550,color:C.muted,lineHeight:1.5};
const small={fontSize:12,color:C.muted,lineHeight:1.5};
const title={fontSize:16,fontWeight:650,lineHeight:1.4,margin:0,color:C.ink};
const button={padding:"8px 14px",border:"1px solid "+C.border,borderRadius:20,background:C.card,color:C.ink,fontSize:13,fontWeight:550,cursor:"pointer",minHeight:36};
const select={...button,width:"100%",fontWeight:500,outlineOffset:3};
const grid={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,210px),1fr))",gap:1,background:C.border,border:"1px solid "+C.border,borderRadius:14,overflow:"hidden"};
const badge={display:"inline-flex",alignItems:"center",gap:6,borderRadius:20,padding:"4px 9px",fontSize:11,fontWeight:550,color:C.muted,background:C.track,whiteSpace:"nowrap"};
function Metric({name,value,detail}) {
  return <section style={{background:C.card,padding:"15px 18px",display:"flex",flexDirection:"column",gap:5,minWidth:0}}>
    <span style={{...label,fontSize:11,letterSpacing:".045em",textTransform:"uppercase"}}>{name}</span>
    <div style={{fontSize:"clamp(20px,2.1vw,26px)",fontWeight:680,color:C.ink,fontVariantNumeric:"tabular-nums",overflowWrap:"anywhere"}}>{value}</div>
    <div style={small}>{detail}</div>
  </section>;
}

function RiskBars({report}) {
  const scale=contributionScale(report.weights,report.risk);
  const rows=report.positions.map((p,i)=>({...p,weight:report.weights[i],risk:report.risk[i]})).sort((a,b)=>(Number.isFinite(b.risk)?b.risk:-Infinity)-(Number.isFinite(a.risk)?a.risk:-Infinity));
  const total=riskTotal(report.risk);
  const reconciles=Number.isFinite(total)&&Math.abs(total-1)<1e-6;
  const bar=(value,color)=>{
    const b=scale.bar(value);
    return <div style={{position:"relative",height:7,borderRadius:5,background:C.track,overflow:"hidden",flex:1,minWidth:40}} aria-hidden="true">
      <div style={{position:"absolute",left:scale.zero+"%",top:0,bottom:0,width:1,background:C.muted,zIndex:1}}/>
      {b&&<div style={{position:"absolute",left:b.left+"%",width:b.width+"%",top:0,bottom:0,background:color,borderRadius:5}}/>}
    </div>;
  };
  const th={...label,textAlign:"left",padding:"10px 10px",borderBottom:"1px solid "+C.border,fontWeight:500,whiteSpace:"nowrap"};
  const td={padding:"12px 10px",borderBottom:"1px solid "+C.border,fontSize:13,fontVariantNumeric:"tabular-nums"};
  const cell=(value,color)=><div style={{display:"flex",alignItems:"center",gap:10,minWidth:125}}>{bar(value,color)}<span style={{width:60,textAlign:"right",whiteSpace:"nowrap"}}>{percent(value)}</span></div>;
  return <section style={{...card,padding:"16px 18px",display:"grid",gap:11}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",gap:12,flexWrap:"wrap"}}>
      <div><h2 style={title}>Risk contribution</h2><p style={{...small,marginTop:3}}>Weight compared with contribution to portfolio volatility.</p></div>
      <span style={badge}>{reconciles?"Reconciled: ":"Total: "}{percent(total)}</span>
    </div>
    <div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",minWidth:540}}>
        <thead><tr><th style={th}>Asset</th><th style={{...th,textAlign:"right"}}>Market value</th><th style={th}>Weight</th><th style={th}>Risk contribution</th></tr></thead>
        <tbody>{rows.map((p,i)=><tr key={p.id+"-"+i}><td style={{...td,fontWeight:600}}>{p.label}</td><td style={{...td,textAlign:"right",whiteSpace:"nowrap"}}>{money(p.value,report.currency)}</td><td style={td}>{cell(p.weight,C.slate)}</td><td style={{...td,color:p.risk<0?C.red:C.ink}}>{cell(p.risk,p.risk<0?C.red:C.blue)}</td></tr>)}</tbody>
      </table>
    </div>
    <p style={{...small,margin:0}}>Negative risk contributions may reduce portfolio volatility. Bars share a common percentage scale.</p>
  </section>;
}


function Dashboard({ctx}) {
  const [accounts,setAccounts]=useState([]),[id,setId]=useState(""),[confidence,setConfidence]=useState(.95),[report,setReport]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState("accounts"),[loaded,setLoaded]=useState(false);
  async function load(){
    setBusy("accounts");setError("");setReport(null);
    try{const a=await ctx.api.accounts.getAll();const eligible=a.filter(x=>x.isActive&&!x.isArchived);setAccounts(eligible);setId(old=>eligible.some(x=>x.id===old)?old:eligible[0]?.id??"");setLoaded(true);}
    catch(e){setError(String(e));}
    finally{setBusy("");}
  }
  useEffect(()=>{void load();},[ctx]);
  async function run(){setBusy("analysis");setError("");setReport(null);try{setReport(await analyze(ctx,id,confidence));}catch(e){setError(String(e));}finally{setBusy("");}}
  const conf=Math.round(confidence*100)+"%";
  return <main style={{padding:"clamp(12px,2vw,24px)",fontFamily:"inherit",background:C.bg,color:C.ink,minHeight:"100vh",boxSizing:"border-box",overflowWrap:"break-word",lineHeight:1.5}}>
    <div style={{maxWidth:1400,margin:"0 auto",display:"grid",gap:14}}>
      <header style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap",padding:"4px 0"}}>
        <div><h1 style={{fontSize:22,fontWeight:680,margin:0,lineHeight:1.4}}>Market risk</h1><p style={{...small,margin:0}}>Portfolio risk analysis</p></div>
        <span style={small}>Calculated locally</span>
      </header>
      <section style={{display:"flex",gap:10,alignItems:"end",flexWrap:"wrap",padding:"2px 0"}} aria-label="Analysis controls">
          <label style={{display:"grid",gap:4,flex:"1 1 230px",maxWidth:400}}><span style={label}>Account</span><select style={select} disabled={!!busy} value={id} onChange={e=>{setId(e.target.value);setReport(null);setError("");}}><option value="">Choose an account</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <div style={{display:"grid",gap:4}}><span style={label}>Confidence</span><div role="group" aria-label="Confidence level" style={{display:"flex",gap:3,background:C.track,padding:3,borderRadius:20}}>{[.95,.99].map(c=><button key={c} aria-pressed={c===confidence} disabled={!!busy} onClick={()=>{setConfidence(c);setReport(null);setError("");}} style={{...button,minWidth:60,minHeight:30,padding:"5px 12px",background:c===confidence?C.card:"transparent",borderColor:c===confidence?C.border:"transparent",color:c===confidence?C.ink:C.muted}}>{Math.round(c*100)}%</button>)}</div></div>
          <div style={{display:"flex",gap:8,marginLeft:"auto",flexWrap:"wrap"}}><button style={{...button,opacity:busy ? 0.6 : 1}} disabled={!!busy} onClick={load}>{busy==="accounts"?"Loading...":"Refresh accounts"}</button>
          <button disabled={!!busy||!id} onClick={run} style={{...button,background:busy||!id?"#a5a5a5":C.accent,borderColor:"transparent",color:C.primaryText,cursor:busy||!id?"not-allowed":"pointer"}}>{busy==="analysis"?"Calculating...":"Analyze"}</button></div>
      </section>

      {error&&<section role="alert" style={{...card,borderColor:C.red,background:C.card}}><strong style={{color:C.red}}>Analysis unavailable</strong><p style={{fontSize:13,margin:"6px 0 0"}}>{error}</p></section>}
      {busy&&<section role="status" style={{...card,textAlign:"center",padding:32}}><strong style={{color:C.accent}}>{busy==="accounts"?"Loading accounts…":"Calculating portfolio risk…"}</strong><p style={{...small,marginTop:6}}>Your portfolio data stays on this device.</p></section>}
      {!report&&!busy&&!error&&<section style={{...card,textAlign:"center",padding:28,borderStyle:"solid"}}><h2 style={title}>{loaded&&!accounts.length?"No investment accounts yet":"Ready to analyze"}</h2><p style={{...small,margin:"8px auto 0",maxWidth:450}}>{loaded&&!accounts.length?"Create or import an investment account in Wealthfolio, then refresh accounts.":"Select a portfolio and confidence level, then run risk analysis to see your exposure and potential historical losses."}</p></section>}
      {report&&<>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}><h2 style={title}>Risk snapshot</h2><span style={small}>{report.observations} aligned daily observations · {report.currency} · {conf} confidence · 1-day horizon</span></div>
        <div style={grid}>
          <Metric name="Portfolio value" value={money(report.total,report.currency)} detail={report.positions.length+" holdings analyzed"} marker="▤"/>
          <Metric name="Annual volatility" value={percent(report.vol)} detail="Sample volatility · annualized using 252 days" accent={C.accent} marker="∿"/>
          <Metric name={conf+" historical VaR"} value={money(report.var*report.total,report.currency)} detail={percent(report.var)+" of portfolio · 1-day loss threshold"} accent={C.orange} marker="↘"/>
          <Metric name={conf+" expected shortfall"} value={money(report.es*report.total,report.currency)} detail={percent(report.es)+" of portfolio · tail loss estimate"} accent={C.red} marker="!" />
        </div>
        <RiskBars report={report}/>
      </>}
      <footer style={{...small,padding:"4px 4px 14px",display:"grid",gap:4}}>
        <strong style={{color:C.ink}}>Methodology & limitations</strong>
        <span>Historical estimates are not predictions or maximum loss limits. Current holdings are held at fixed weights across aligned adjusted-price returns. MVP excludes cash, FX and short positions. Risk shares describe volatility, not VaR contributions.</span>
      </footer>
    </div>
  </main>;
}
export default function enable(ctx){ctx.router.add({id:"risk",path:"/addons/openrisk",component:()=> <Dashboard ctx={ctx}/>});}
