import pytest
from app.combat.condition_rules import apply_prone
from app.combat.cunning_strike import select_trip_die_cost, resolve_trip
from app.combat.dice import FixedDiceProvider
from app.combat.state import build_combatant_state
from app.content.audited_rogue import build_mara_quickstep_level
from app.content.fighter_progression import build_karnok_stoneward_level
from app.content.fighter_champion_2014_runtime import build_karnok_stoneward_2014

@pytest.mark.parametrize("edition", ["2014", "2024"])
def test_shared_prone_idempotent_and_immunity(edition):
    hero=build_karnok_stoneward_2014(5) if edition=="2014" else build_karnok_stoneward_level(5)
    state=build_combatant_state(hero)
    assert apply_prone(state) and apply_prone(state)
    assert state.active_effect_ids.count("prone")==1
    fresh=build_combatant_state(hero.model_copy(update={"condition_immunities":["prone"]}))
    assert not apply_prone(fresh) and "prone" not in fresh.active_effect_ids

def test_trip_rechecks_immunity_after_selection():
    attacker=build_combatant_state(build_mara_quickstep_level(5))
    defender=build_combatant_state(build_karnok_stoneward_level(5))
    assert select_trip_die_cost(attacker,defender,"1:mara")==1
    defender.template=defender.template.model_copy(update={"condition_immunities":["prone"]})
    result=resolve_trip(attacker,defender,FixedDiceProvider([1]),"1:mara")
    assert result.save_succeeded is False
    assert not result.applied and "prone" not in defender.active_effect_ids

