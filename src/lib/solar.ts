export const assumptions={yieldPerKw:120,areaPerKw:100,baseCostPerKw:58000,batteryPremiumPerKw:35000} as const;
export function centralSubsidy(kw:number) {
  return Math.round(Math.min(Math.max(0,kw),2)*30000+Math.min(Math.max(0,kw-2),1)*18000);
}
export function estimate(input:{bill:number;units:number;roof:number;tariff:number;system:"on-grid"|"hybrid"|"off-grid";home:boolean}) {
  const {bill,units,roof,tariff,system,home}=input;
  if (![bill,units,roof,tariff].every(Number.isFinite)||bill<0||units<0||roof<=0||tariff<=0) return null;
  const demand=units||bill/tariff;
  const target=Math.ceil(demand/assumptions.yieldPerKw*10)/10;
  const kw=Math.round(Math.min(target,Math.floor(roof/assumptions.areaPerKw*10)/10)*10)/10;
  const generation=Math.round(kw*assumptions.yieldPerKw);
  const cost=Math.round(kw*(assumptions.baseCostPerKw+(system==="on-grid"?0:assumptions.batteryPremiumPerKw)));
  const subsidy=home&&system!=="off-grid"?centralSubsidy(kw):0;
  const annual=system==="off-grid"?0:Math.round(Math.min(generation*tariff,demand*tariff,bill||Infinity)*12);
  return {kw,generation,cost,subsidy,annual,payback:annual?Math.max(cost-subsidy,0)/annual:null};
}
