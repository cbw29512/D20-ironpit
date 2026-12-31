import pytest
from app.combat.ability_checks import ability_check_roll_mode
from app.combat.saving_throw_rolls import saving_throw_mode, resolve_saving_throw
from app.combat.state import build_combatant_state
from app.combat.dice import FixedDiceProvider
from app.content.fighter_champion_2014_runtime import build_karnok_stoneward_2014
from app.content.fighter_progression import build_karnok_stoneward_level
from app.domain.models import RollMode

@pytest.mark.parametrize("factory",[build_karnok_stoneward_2014,build_karnok_stoneward_level])
def test_actual_condition_d20_modes(factory):
    t=factory(5)
    p=build_combatant_state(t); p.active_effect_ids.append("poisoned")
    assert ability_check_roll_mode(p,ability="strength") is RollMode.DISADVANTAGE
    assert ability_check_roll_mode(p,ability="strength",advantage_sources=5) is RollMode.NORMAL
    assert saving_throw_mode(p,"dexterity") is RollMode.NORMAL
    immune=build_combatant_state(t.model_copy(update={"condition_immunities":["poisoned"]}))
    immune.active_effect_ids.append("poisoned")
    assert ability_check_roll_mode(immune,ability="strength") is RollMode.NORMAL
    held=build_combatant_state(t); held.active_effect_ids.append("restrained")
    assert saving_throw_mode(held,"dexterity") is RollMode.DISADVANTAGE
    assert saving_throw_mode(held,"constitution") is RollMode.NORMAL
    roll,_=resolve_saving_throw(held,"dexterity",40,FixedDiceProvider([5,15]))
    assert roll.mode is RollMode.DISADVANTAGE and roll.selected_roll==5
    immune=build_combatant_state(t.model_copy(update={"condition_immunities":["restrained"]}))
    immune.active_effect_ids.append("restrained")
    roll,_=resolve_saving_throw(immune,"dexterity",40,FixedDiceProvider([15]))
    assert roll.mode is RollMode.NORMAL and roll.selected_roll==15
    innate=build_combatant_state(t.model_copy(update={"innate_condition_ids":["restrained"]}))
    assert saving_throw_mode(innate,"dexterity") is RollMode.DISADVANTAGE
    exhausted=build_combatant_state(t); exhausted.exhaustion_level=1
    expected=RollMode.DISADVANTAGE if t.ruleset=="2014" else RollMode.NORMAL
    assert ability_check_roll_mode(exhausted,ability="strength") is expected

