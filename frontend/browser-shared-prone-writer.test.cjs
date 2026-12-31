"use strict";
const assert=require("node:assert/strict");
require("./browser-test-runtime.cjs").loadWebsite();
const R=window.IRON_PIT_BROWSER_CONDITION_RULES;
const S=window.IRON_PIT_BROWSER_SNEAK_ATTACK;
const heroes=Object.values(window.IRON_PIT_BROWSER_HEROES);
for(const edition of ["2014","2024"]){
 const hero=heroes.find(h=>h.ruleset===edition);
 const a=window.IRON_PIT_BROWSER_STATE.buildState(hero);
 assert.ok(R.applyProne(a)&&R.applyProne(a));
 assert.equal(a.active_effect_ids.filter(x=>x==="prone").length,1);
 const b=window.IRON_PIT_BROWSER_STATE.buildState({...hero,condition_immunities:["prone"]});
 assert.equal(R.applyProne(b),false);
 assert.ok(!b.active_effect_ids.includes("prone"));
}
const rogue=window.IRON_PIT_BROWSER_STATE.buildState(heroes.find(h=>h.id==="mara-quickstep-l5"));
const defender=window.IRON_PIT_BROWSER_STATE.buildState(heroes.find(h=>h.id==="karnok-stoneward-l5"));
assert.equal(S.tripDieCost(rogue,defender,"1:mara"),1);
defender.template={...defender.template,condition_immunities:["prone"]};
window.IRON_PIT_DICE={roll:()=>1,rollMany:(n)=>Array(n).fill(1)};
const result=S.resolveTrip(rogue,defender,"1:mara");
assert.equal(result.saveSucceeded,false);
assert.equal(result.applied,false);
assert.ok(!defender.active_effect_ids.includes("prone"));
console.log("Shared Prone identity and late immunity parity passed.");

