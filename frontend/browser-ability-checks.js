(() => {
  "use strict";

  function skillBonus(state, ability, skill) {
    const scores = state.template.ability_scores;
    if (!scores || !Number.isInteger(scores[ability]) || typeof skill !== "string" || !skill.trim()) {
      throw new Error("Skill check requires certified ability scores and source skill.");
    }
    const recorded = state.template.skill_bonuses?.[skill.toLowerCase()];
    const base = recorded == null ? Math.floor((scores[ability] - 10) / 2) : recorded;
    if (!Number.isInteger(base)) throw new Error("Source skill bonus must be an integer.");
    const reductions = window.IRON_PIT_BROWSER_ABILITY_SCORE_REDUCTION;
    if ((state.ability_score_reductions?.[ability] || 0) > 0 && !reductions?.abilityModifierDelta) {
      throw new Error("Skill checks require live score reduction support.");
    }
    return base + (reductions?.abilityModifierDelta(state, ability) || 0);
  }

  function mode(state, advantageSources = 0, disadvantageSources = 0, options = {}) {
    try {
      const generic = window.IRON_PIT_BROWSER_MODIFIERS?.d20TestAdvantage(state) || 0;
      const sourceAdvantage = Number(Boolean(options.ability && (state.timed_effects || []).some(
        (effect) => (effect.ability_check_advantage_abilities || []).includes(options.ability),
      )));
      const contexts = window.IRON_PIT_BROWSER_ENVIRONMENT_CONTEXTS;
      const context = options.member
        ? (contexts?.disadvantageSources(options.member, options.setup, "ability_checks") || 0)
          + (options.skill === "perception" && options.reliesOnSight
            ? (contexts?.disadvantageSources(
              options.member, options.setup, "sight_based_perception_checks",
            ) || 0) : 0)
        : 0;
      let zoneSight = 0;
      if (options.member && options.skill === "perception" && options.reliesOnSight) {
        const zones = options.setup?.save_zones || [];
        const detector = window.IRON_PIT_BROWSER_SAVE_ZONES?.lightObscuresSightCheck;
        if (zones.some((zone) => zone.lightlyObscured) && typeof detector !== "function") {
          throw new Error("Sight-based Perception requires save-zone light-obscurity support.");
        }
        zoneSight = Number(Boolean(detector?.(options.member, options.setup)));
      }
      const timed = (window.IRON_PIT_BROWSER_TIMED_CONTROL?.abilityD20Disadvantage(state, options.ability) || 0)
        + (window.IRON_PIT_BROWSER_TIMED_CONTROL?.abilityCheckDisadvantage(state) || 0);
      const held = window.IRON_PIT_BROWSER_GRAPPLE?.checkSaveDisadvantage?.(state, options.ability) || 0;
      // The universal condition query handles existing source-specific immunity.
      const conditions = window.IRON_PIT_BROWSER_CONDITION_RULES;
      if (!conditions?.has && (state.active_effect_ids?.includes("poisoned")
          || state.template?.innate_condition_ids?.includes("poisoned")))
        throw new Error("Poisoned ability checks require universal condition rules.");
      const poison = Number(Boolean(conditions?.has?.(state, "poisoned", options.setup)));
      const exhaustion = window.IRON_PIT_BROWSER_EXHAUSTION;
      if (!exhaustion?.abilityCheckDisadvantage && state.template.ruleset === "2014" && state.exhaustion_level > 0)
        throw new Error("2014 ability checks require universal exhaustion rules.");
      const exhausted = exhaustion?.abilityCheckDisadvantage(state) || 0;
      return window.IRON_PIT_BROWSER_ROLLS.modeFromSources(
        advantageSources + generic + sourceAdvantage, disadvantageSources + context + zoneSight + timed + held + poison + exhausted,
      );
    } catch (error) {
      console.error("Browser ability-check roll mode failed", { combatant: state?.template?.name, error });
      throw error;
    }
  }

  function applyMinimum(state, ability, roll) {
    try {
      const rules = (state.template.ability_check_minimums || []).filter((rule) => rule.ability === ability);
      if (!rules.length) return roll;
      const reducer = window.IRON_PIT_BROWSER_ABILITY_SCORE_REDUCTION;
      if ((state.ability_score_reductions?.[ability] || 0) > 0 && !reducer?.effectiveScore) {
        throw new Error("Ability-score reduction runtime required for a drained check minimum.");
      }
      // The source card is immutable; minimums follow the live combat score.
      const score = reducer?.effectiveScore
        ? reducer.effectiveScore(state, ability) : state.template.ability_scores?.[ability];
      if (!Number.isInteger(score)) {
        throw new Error(`${state.template.name} has an ability-check minimum without a certified ${ability} score.`);
      }
      if (roll.total >= score) return roll;
      const rule = [...rules].sort((a, b) => a.source_id.localeCompare(b.source_id))[0];
      const revision = {
        source_effect_id: rule.source_id, kind: "total_replacement",
        original_rolls: [...(roll.rolls || [])], replacement_rolls: [...(roll.rolls || [])],
        original_modifier: roll.modifier || 0, replacement_modifier: roll.modifier || 0,
        original_selected: roll.selected_roll ?? null, replacement_selected: roll.selected_roll ?? null,
        original_total: roll.total, replacement_total: score, accepted: "replacement", replaced_die_index: null,
      };
      return { ...roll, notation: `${roll.notation} [${rule.source_id}]`, total: score,
        revisions: [...(roll.revisions || []), revision] };
    } catch (error) {
      console.error("Browser ability-check minimum failed", { ability, combatant: state?.template?.name, error });
      throw error;
    }
  }

  function resolve(state, ability, roll, dc, options = {}) {
    try {
      let revised = applyMinimum(state, ability, roll);
      if ((state.active_d20_bonus_dice || []).length) {
        if (!Number.isInteger(options.round)) throw new Error("Active d20 bonus die requires ability-check round context.");
        const bonus = window.IRON_PIT_BROWSER_D20_BONUS_DICE;
        if (!bonus) throw new Error("D20 bonus-die runtime is not loaded for an active ability-check grant.");
        revised = bonus.applyIfUseful(state, "ability_check", revised, dc, options.round).roll;
      }
      const resourceBacked = state.template.resource_backed_d20_bonus_dice || [];
      if (resourceBacked.some((grant) => (grant.test_kinds || []).includes("ability_check"))) {
        const bonus = window.IRON_PIT_BROWSER_D20_BONUS_DICE;
        if (!bonus) throw new Error("Resource-backed d20 bonus runtime is not loaded.");
        revised = bonus.applyResourceBackedIfUseful(
          state, "ability_check", revised, dc,
        ).roll;
      }
      if (options.roller && options.setup) {
        const adjustment = window.IRON_PIT_BROWSER_D20_OUTCOME_ADJUSTMENTS?.applyIfUseful(
          options.roller, options.setup, "ability_check", revised, dc,
        );
        if (adjustment?.featureId) revised = adjustment.roll;
      }
      const grants = state.template.failed_d20_test_override_grants || [];
      const eligible = grants.some((grant) => (grant.test_kinds || []).includes("ability_check"));
      if (eligible && !window.IRON_PIT_BROWSER_D20_TEST_OVERRIDE) {
        throw new Error("Failed-D20 override runtime is not loaded for a declared ability-check capability.");
      }
      revised = window.IRON_PIT_BROWSER_D20_TEST_OVERRIDE?.apply(
        state, revised, revised.total < dc, "ability_check",
      ).roll || revised;
      return { roll: revised, succeeded: revised.total >= dc };
    } catch (error) {
      console.error("Browser ability-check outcome failed", { ability, combatant: state?.template?.name, error });
      throw error;
    }
  }

  window.IRON_PIT_BROWSER_ABILITY_CHECKS = { applyMinimum, mode, resolve, skillBonus };
})();
