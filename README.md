# ChronoTrace · 历史系统追踪器

> **Inspecting human history like a distributed legacy system — learned in public, incrementally built with AI.**
>
> 把历史当作没有设计者的巨型分布式遗留系统来追踪——一边学习，一边由 AI 增量构建的个人开源名片。

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Schema](https://img.shields.io/badge/Zod-Epistemic_Schema-2DD4BF?style=flat-square)
![Bilingual](https://img.shields.io/badge/i18n-ZH_%2F_EN-A78BFA?style=flat-square)

**Live Demo / 在线体验**: https://buding-paw.github.io/chronotrace/

---

## Why This Exists / 为什么做这个产品

Most AI-generated history timelines read like repackaged Wikipedia lists. **ChronoTrace** is built around three deliberate design choices:

1. **Observability UI for Parallel History (并行追踪视角)**
   - Multiple concurrent regime swimlanes (Central Plains, Liao & Northern Han, Jiangnan, Ba-Shu, Southern States, plus a **World Sync Track**).
   - **Live Year Time-Probe**: Hover or pin any year (e.g., `965 CE`) to see every active state and every major historical figure's **exact age** at that exact cross-section.
   - **Character Lifespan Gantt** aligned to the same year axis, with peak windows, automatic contemporary overlap detection, and `Constraint → Decision → Trade-off` cards.
   - **Interactive Causal DAG Overlay** showing how warlord coups (`907`), the Yanyun cession (`936`), and Chai Rong's sudden death (`959`) locked Northern Song into coup-proof isolation (`961`) and eventually the Chanyuan parity (`1004`).

2. **The 7-Questions Systems Lens (七道题分析框架)**
   - Every regime is inspected across the same 7 recurring governance axes: **Legitimacy (名) · Fiscal (钱) · Military (兵) · Center-Local (地) · Talent (人) · Succession (传) · External Threat (外)**, complete with an optional distributed-systems analogy layer (Root CA, Least-Privilege Isolation, Resource Quotas, Leader Election).

3. **4-Layer Epistemic Tagging (反 AI 幻觉的认知分层契约)**
   - Every claim in `data/` is strictly typed and validated at build time via Zod:
     - `FACT` / `史实` — mainstream consensus (**source required**)
     - `INTERP` / `主流解释` — structural interpretation
     - `DISPUTED` / `争议与史料偏差` — explicit historiographical caveat & victor-bias warnings (**source required**)
     - `BENNO NOTE` / `Benno 笔记` — date-stamped personal learning reflections, never conflated with consensus

---

## Live Content & Learn-in-Public Roadmap / 当前切片与路线图

| Slice | Span | Scope | Status |
|---|---|---|---|
| **SLICE-01** | `907 – 1005 CE` | Five Dynasties → Early Northern Song + Liao / Ten Kingdoms / Otto I HRE | **LIVE** |
| **SLICE-02** | `770 BCE – 220 CE` | Warring States → Qin-Han Template ∥ Greek Poleis & Rome | Next Up |
| **SLICE-03** | `220 – 907 CE` | Wei-Jin Clans → Sui-Tang & An Lushan Death Chain ∥ 476 Fall of Rome | Queued |
| **SLICE-04** | `1005 – 1279 CE` | Wang Anshi Reforms, Jingkang & Southern Song | Queued |

All 16 Chinese anchor milestones and 11 World alignment anchors (2070 BCE – 1949 CE) are already indexed in the **4000Y Macro** view.

---

## Keyboard Shortcuts / 极客快捷键

- `1` / `2` / `3` — Switch between **Trace Timeline**, **7Q Matrix**, and **4000Y Macro**
- `⌘K` / `Ctrl+K` / `/` — Open bilingual Command Palette search
- `L` — Instant **中文 / English** toggle
- Click the top **Time Ruler** — Pin / unpin the vertical Year Time-Probe

---

## Engineering & AI Build Workflow / 工程与 AI 增量协作

```text
Study / Listen / Read (Benno)
   └─► Raw questions & reflections
          └─► AI Agent follows AGENTS.md + Zod Schema
                 └─► Bilingual JSON update in data/slices/*.json
                        └─► npm run validate:data && npm test && npm run build
                               └─► GitHub Actions → GitHub Pages (Static)
```

### Local Commands

```bash
npm install
npm run validate:data   # Strict Zod schema + DAG referential integrity checks
npm test                # Vitest domain & data tests
npm run dev             # Local dev server
npm run build           # Validate + TypeScript check + static production bundle
```

---

## Author

Built by **Benno Xiao** ([@buding-paw](https://github.com/buding-paw)) with AI agents — exploring history through systems thinking and practicing specification-driven AI software engineering.
