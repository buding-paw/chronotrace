# AGENTS.md — ChronoTrace AI Incremental Build Protocol

This repository is designed to be **learned in public by Benno** and **incrementally built by AI coding agents**.
Human owns curiosity, framing, judgment, and final review; AI owns bilingual data modeling, historical cross-checking, schema validation, UI polish, and CI health.

## Core Design Principles

1. **Data and View Strictly Decoupled**:
   - All historical content lives in `data/meta.json`, `data/macro-anchors.json`, and `data/slices/*.json`.
   - Never hardcode historical narratives inside React components.
2. **Bilingual First (`zh` + `en`)**:
   - Every user-facing string in `data/` must carry both natural Chinese (`zh`) and idiomatic English (`en`). Avoid stiff literal translations.
3. **Strict 4-Layer Epistemic Hygiene (Anti-Hallucination Contract)**:
   - `fact`: Mainstream scholarly consensus. **MUST include `source`** (primary chronicle or respected scholarship).
   - `interp`: Structural or causal interpretation. Clearly separated from bare facts.
   - `disputed`: Contested events, victor-bias historiography, or unresolved mysteries (e.g., *Candle Shadows & Axe Sounds*, *Meng Chang*, *Feng Dao*). **MUST include `source`**.
   - `benno`: Benno's personal dated learning notes. **MUST include `date` (`YYYY-MM-DD`)** and faithfully reflect his actual judgment—never fabricate Benno quotes.
4. **7-Questions Governance Lens (`名 / 钱 / 兵 / 地 / 人 / 传 / 外`)**:
   - Analyze regimes and events through Legitimacy (`ming`), Fiscal/Land (`qian`), Military (`bing`), Center-Local (`di`), Elite Recruitment (`ren`), Succession (`chuan`), and External Threat (`wai`).
   - Systems-architecture analogies are welcome as mental scaffolds, while remembering that states evolved through constraints and bargaining rather than top-down blueprints.

## Adding a New Study Slice or Updating Existing Notes

When Benno shares new reading/podcast notes, questions, or reflections:

1. Locate the target slice in `data/slices/*.json` (or create a new slice file matching `SliceDataSchema` in `src/schema/history.ts`).
2. Add or enrich regimes, figures (with `decisions` framed as `constraint -> choice -> tradeoff`), events, and causal edges.
3. Explicitly inspect for **victor bias / historiography caveats** and attach `historiographyWarning` or `disputed` entries where warranted.
4. Add Benno's authentic reflections under `kind: "benno"` with the exact ISO date.
5. Run the full verification gate before reporting done:

```bash
npm run validate:data
npm test
npm run build
```

Never bypass Zod schema validation or weaken source-citation checks.
