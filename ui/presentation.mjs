export const percent = value => Number.isFinite(value) ? new Intl.NumberFormat("en-US",{style:"percent",minimumFractionDigits:2,maximumFractionDigits:2}).format(value) : "N/A";
export const money = (value,currency) => Number.isFinite(value) ? new Intl.NumberFormat("en-US",{style:"currency",currency}).format(value) : "N/A";
export function contributionScale(weights, risks) {
  const values=[...weights,...risks].filter(Number.isFinite);
  const min=Math.min(0,...values), max=Math.max(1,...values);
  const span=max-min;
  return {zero: -min/span*100, bar(value) {
    if (!Number.isFinite(value)) return null;
    return {left:(Math.min(0,value)-min)/span*100,width:Math.abs(value)/span*100};
  }};
}
export function riskTotal(risks) {return risks.every(Number.isFinite)?risks.reduce((s,x)=>s+x,0):NaN;}

