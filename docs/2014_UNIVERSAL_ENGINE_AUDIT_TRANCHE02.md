# 2014-first universal engine audit — tranche 02

Base: db4ada9c60b4e7cf7afc4bdc4321581b9f69a30b, upstream 2d0627d4c1cfe8a514daedfb6616e88abb74e53c. Same isolated engine branch. Main exact prior CI success https://github.com/cbw29512/D20-ironpit/actions/runs/45776743421. No source-card or edition changes.

## Confirmed defect, repair and disposition
- Both editions: a Poisoned normal generic ability check previously incorrectly returned normal mode. Generic save/skill/ability callers now query the shared active-condition resolver, respecting condition immunity. All checks get the existing Poisoned disadvantage. Generic check mode additionally includes existing 2014 exhaustion and ability-scoped timed/held source penalties; 2024 Exhaustion's existing flat penalty remains distinct.
- Both editions: an immune creature with a stale Restrained marker incorrectly had Dexterity-saving disadvantage. Now query canonical condition status instead of raw marker presence, including innate conditions and context. Poisoned does not affect saves.
- Python saving-throw mode now reuses the same existing D20 Advantage/Disadvantage cancellation reducer as attacks/ability checks; browser already reused it.
- Generic escape-check adapter no longer separately adds Poisoned or existing exhaustion/timed source counts; source-linked Frightened remains a caller concern. Other already canonical Poisoned callers remain mathematically nonstacking; follow-up audit required. Browser grapple escape raw Poisoned check remains blocked by open PR #1291 touching browser-grapple.js, so no overlap. Do not silently treat Frightened as unconditional if source visibility cannot be proven. No new resolver by class or monster name.
- Browser test harnesses requiring these common modules fail closed when an outcome-relevant marker exists but condition/exhaustion runtime is absent, rather than inventing a rule. Corrected old browser-control fixture to load real dependencies; original assertions retained.

## Verification
- 41/41 Python focused tests, 65/65 affected browser tests across 64 files including one old fixture corrected after initial 64/65 pass. New production website-module regression separately passed with both editions, stale immunity, innate Restrained, check/save distinctions and Advantage cancellation.
- 2014 source admissions 299/327 unchanged; 240/240 canonical pregens pass. Exact certification manifests and mechanic inventory verified.
- Both new browser regression files added to CI; Python full existing suite discovers both new test files. No new content, no 2024 staging changes.
- Exact-head CI and deliberate production release remain separate gates. Actual public site lock and source identity must be verified before release.

