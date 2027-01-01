import assert from "node:assert/strict";
import test from "node:test";
import {mixMatch,posterIndex,visibleRows} from "../app/tv2/setbOffer.ts";

const pack = { category:"CIGARETTES", name:"PLAYFARE FULL", sku:"1009", price:"$2.50" };
const premium = ["1026","1027"].map(sku=>({...pack, sku,price:"$10"}));
const items=[pack,...premium];

test("SETB deal requires the matching pack and current price",()=>{
  assert.equal(mixMatch(pack),true);
  for(const edit of [{price:"$2"},{sku:"1029"},{sku:"1025"},{sku:"1027"},{sku:"1000, 1001"},{category:"WRAPS"}]){
    assert.equal(mixMatch({...pack,...edit}),false);
  }
});
test("rotate two posters only when their items are available",()=>{
  assert.deepEqual([0,2499,2500,12499,12500,32499,32500,42500,62500].map(t=>posterIndex(items,t)),[-1,-1,0,0,-1,-1,1,-1,0]);
  assert.equal(posterIndex([],2500),-1);
  assert.equal(posterIndex([premium[0]],32500),-1);
  assert.equal(posterIndex([pack],32500),0);
  assert.equal(posterIndex(premium,2500),1);
});
test("highlight cycles and reindexes after a sellout",()=>{
  const all=Array.from({length:31},(_,i)=>({...pack,sku:String(i)}));
  const selected=t=>visibleRows(all,t).find(x=>x.selected).item.sku;
  assert.deepEqual([0,7499,7500,67500,75000].map(selected),["0","0","1","9","1"]);
  assert.equal(new Set(Array.from({length:310},(_,i)=>selected(i*7500))).size,31);
  assert.deepEqual(visibleRows([],10000),[]);
  assert.equal(visibleRows([pack],95000)[0].selected,true);
});
