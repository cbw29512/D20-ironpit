# Iron Pit 2014-first universal engine audit — tranche 01

## Ownership and provenance
- Owner: Dot, explicitly assigned combat engine by Chris; Eldria/JARVIS owned separately.
- Upstream main: 2d0627d4c1cfe8a514daedfb6616e88abb74e53c (remote verified).
- Isolated worktree: engine-2014, branch audit/2014-universal-engine. No push, merge or deployment. 2024 Batch01 worktree/commit and unfinished Ape worktree preserved separately.
- All 59 open PRs inspected for file collisions. #1291/#1036/#890 touch attack rider paths; #1341/#1327/#1122/#1119/#984 overlap various timed/zero-HP paths; #1118 overlaps swallow. No touched production or test file overlaps identified in selected scope. Do not force reconciliation of stale branches; current owner and exact head needed before release.
- Qualifying source baseline: 240/240 canonical 2014 pregens (12 classes × 20 levels), 299/327 2014 monsters admitted, 28 blocked; 141/330 2024 on exact upstream, separately staged Batch01 143/330. Admission is not complete fight certification.
- Existing registry: 67 IDs, 55 supported/10 partial/2 unsupported, no duplicate IDs and no missing referenced files (82 Python, 58 browser, 96 tests). Shared module references (15 Python, 15 browser, 20 test files) **REUSE**, not semantic duplicate. Hero demand: 441 indexed IDs (broader targets not canonical pregen certification). This is an existing catalog, not proof all runtime names are indexed.

## Prone duplicate disposition
| Existing path | Disposition | Reason |
|---|---|---|
| 2014 Open Hand Technique | CONSOLIDATE | Retains Dexterity save, DC and eligibility; common physical condition writer |
| Delayed fall/turn-end (Grovel etc.) | CONSOLIDATE | Retains independent turn termination and existing source labels |
| 2024 Topple | CONSOLIDATE | Retains Constitution save, mastery and no size restriction |
| 2024 Cunning Strike Trip | CONSOLIDATE + FIX | Retains Dex save and die cost; now checks immunity at actual application |
| Monster on-hit Prone (conditions.py, browser-attack.js) | BLOCKED (overlap) | Existing size and source-template immunity checks; #1291 etc. |
| Unconscious timed apply | BLOCKED (overlap) | Retain source-bound timed lifecycle; #1341/#1327/#1122 |
| Zero HP / stabilization | BLOCKED (overlap pair) | Keep distinct zero-HP lifecycle; #1341/#1327/#1119/#984 |
| Swallow exit | BLOCKED (overlap) | Retain source-owned swallow termination; #1118 |
| Standing/recovery | REUSE/DISTINCT | Condition removal and movement cost, not application; same Prone state |
| General timed condition source records | DISTINCT | Duration, source metadata and expiry; don't flatten those to permanent unconditional Prone |

Confirmed before-fix reproduction on exact main: Cunning Strike selection cost 1, then target gains Prone immunity before save resolution; failed Dex save incorrectly recorded applied=True and inserted ['prone']. On patched runtime, applied=False and no Prone. Shared apply_prone/applyProne is now idempotent, checks existing universal immunity at write time, source caller retains cost/roll/feature name. Four direct state writers consolidated in each engine. This is not whole-engine duplicate audit completion; other state writers blocked until overlapping source work reconciled.

## Verification
- Reference focused 26/26 (including runtime line-limit check), browser 5/5 targeted files incl real website module load and late immunity; generated monster runtime passed; static preparation passed. Existing test fixture method relied on a fallback incomplete ally state, updated to actual condition-state shape; original assertions retained.
- 240/240 2014 source audit repeated; 299 admitted/28 blocked unchanged, no new blockers. Certification manifests and universal mechanic inventory match exact authoritative data.
- New fixture initially referenced wrong roster property and failed; corrected to exact canonical builders. Browser isolated fixture initially lacked condition-state fields; corrected only fixture. No engine tolerance or skipped assertions added.
- Exact-head GitHub CI not performed; no production change, no rollout.
- Next: reconcile open-PR ownership, audit canonical Grapple/Restrained vs containment/source-owned effects and saving throw/damage common primitives. Keep actual source-specific mechanics distinct. No 2024 card promotions in this branch; future integration must replay against verified 2024 Batch01 separately.

