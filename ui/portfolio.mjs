export function alignPositions(positions, histories) {
  if (!positions.length || positions.length > 128) throw Error("Select 1–128 holdings");
  const currency=positions[0].currency;
  if(positions.some(p=>p.currency!==currency || !Number.isFinite(p.value) || p.value<=0)) throw Error("Only positive, single-currency holdings are supported");
  const total=positions.reduce((s,p)=>s+p.value,0);
  if(!Number.isFinite(total)) throw Error("Invalid portfolio value");
  const maps=histories.map(h=>new Map(h.filter(q=>q.currency===currency && Number.isFinite(q.adjclose) && q.adjclose>0).map(q=>[String(q.timestamp).slice(0,10),q.adjclose])));
  const dates=[...maps[0].keys()].filter(d=>maps.every(m=>m.has(d))).sort().slice(-1501);
  if(dates.length<21) throw Error("At least 21 common adjusted-price dates required");
  // Reject missing observations on any asset's available trading dates.
  const union=new Set(maps.flatMap(m=>[...m.keys()].filter(d=>d>=dates[0]&&d<=dates.at(-1))));
  if(union.size!==dates.length) throw Error("Historical price calendars differ; fill missing quotes first");
  const returns=dates.slice(1).flatMap((d,i)=>maps.map(m=>m.get(d)/m.get(dates[i])-1));
  return {total,currency,weights:positions.map(p=>p.value/total),returns,observations:dates.length-1};
}
