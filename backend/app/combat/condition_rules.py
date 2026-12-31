from __future__ import annotations

from app.combat.condition_immunity import condition_is_immune
from app.domain.models import CombatantState
from app.domain.modifiers import ModifierKind

PRONE = "prone"
BLINDED = "blinded"
INVISIBLE = "invisible"
INCAPACITATED = "incapacitated"
PARALYZED = "paralyzed"
PETRIFIED = "petrified"
RESTRAINED = "restrained"
STUNNED = "stunned"
UNCONSCIOUS = "unconscious"


def has_condition(state: CombatantState, condition_id: str, *, setup=None) -> bool:
    if condition_id in state.template.innate_condition_ids:
        return not condition_is_immune(state, condition_id, setup=setup)
    if condition_id not in state.active_effect_ids:
        return False
    timed = [effect for effect in state.timed_effects if effect.effect_id == condition_id]
    if timed:
        return any(
            not condition_is_immune(
                state,
                condition_id,
                source_is_magical=effect.source_is_magical,
                setup=setup,
            )
            for effect in timed
        )
    return not condition_is_immune(state, condition_id, setup=setup)


def apply_prone(state: CombatantState) -> bool:
    """Apply persistent Prone once, respecting current immunity.

    True means accepted (including an already-prone target). Callers own
    source-specific eligibility, save, action cost and event label.
    """
    if condition_is_immune(state, PRONE):
        return False
    if PRONE not in state.active_effect_ids:
        state.active_effect_ids.append(PRONE)
    return True


def invisibility_benefits_suppressed(state: CombatantState) -> bool:
    return any(
        item.kind is ModifierKind.INVISIBILITY_BENEFITS_SUPPRESSED
        for item in state.active_modifiers
    )


def can_see(observer: CombatantState, target: CombatantState, distance_ft: int | None = None) -> bool:
    """Compatibility wrapper around the universal visibility predicate."""
    from app.combat.visibility_rules import can_see as resolve_visibility

    return resolve_visibility(observer, target, distance_ft)


def is_incapacitated(state: CombatantState) -> bool:
    if condition_is_immune(state, INCAPACITATED):
        return False
    return (
        state.is_unconscious
        or has_condition(state, UNCONSCIOUS)
        or has_condition(state, INCAPACITATED)
        or has_condition(state, PARALYZED)
        or has_condition(state, PETRIFIED)
        or has_condition(state, STUNNED)
    )


def automatically_fails_strength_dexterity_save(state: CombatantState) -> bool:
    return (
        state.is_unconscious
        or has_condition(state, UNCONSCIOUS)
        or has_condition(state, PARALYZED)
        or has_condition(state, PETRIFIED)
        or has_condition(state, STUNNED)
    )


def attacks_have_advantage_against(state: CombatantState) -> bool:
    return (
        state.is_unconscious
        or has_condition(state, UNCONSCIOUS)
        or has_condition(state, BLINDED)
        or has_condition(state, PARALYZED)
        or has_condition(state, PETRIFIED)
        or has_condition(state, STUNNED)
    )


def close_hit_is_automatic_critical(state: CombatantState) -> bool:
    return state.is_unconscious or has_condition(state, UNCONSCIOUS) or has_condition(state, PARALYZED)


def condition_speed_is_zero(state: CombatantState) -> bool:
    return (
        state.is_unconscious
        or has_condition(state, UNCONSCIOUS)
        or has_condition(state, PARALYZED)
        or has_condition(state, PETRIFIED)
        or has_condition(state, RESTRAINED)
        or (state.template.ruleset == "2014" and has_condition(state, STUNNED))
    )
