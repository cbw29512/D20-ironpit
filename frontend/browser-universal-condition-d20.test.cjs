"use strict";
const assert=require("node:assert/strict");
require("./browser-test-runtime.cjs").loadWebsite();
const A=window.IRON_PIT_BROWSER_ABILITY_CHECKS;
const S=window.IRON_PIT_BROWSER_SAVES;
const hero=Object.values(window.IRON_PIT_BROWSER_HEROES);
const build=window.IRON_PIT_BROWSER_STATE.buildState;
for(const edition of ["2014","2024"]){
 const card=hero.find(h=>h.ruleset===edition&&h.class_id==="fighter"&&h.level===5);
 const p=build(card);p.active_effect_ids.push("poisoned");
 assert.equal(A.mode(p,0,0,{ability:"strength"}),"disadvantage");
 assert.equal(A.mode(p,5,0,{ability:"strength"}),"normal");
 assert.equal(S.saveMode(p,"dexterity"),"normal");
 const immune=build({...card,condition_immunities:["poisoned"]}); immune.active_effect_ids.push("poisoned");
 assert.equal(A.mode(immune,0,0,{ability:"strength"}),"normal");
 const held=build(card);held.active_effect_ids.push("restrained");
 assert.equal(S.saveMode(held,"dexterity"),"disadvantage");
 assert.equal(S.saveMode(held,"constitution"),"normal");
 const stale=build({...card,condition_immunities:["restrained"]});stale.active_effect_ids.push("restrained");
 assert.equal(S.saveMode(stale,"dexterity"),"normal");
 const innate=build({...card,innate_condition_ids:["restrained"]});
 assert.equal(S.saveMode(innate,"dexterity"),"disadvantage");
 const tired=build(card);tired.exhaustion_level=1;
 assert.equal(A.mode(tired,0,0,{ability:"strength"}),edition==="2014"?"disadvantage":"normal");
}
console.log("Universal condition D20 query parity passed.");

