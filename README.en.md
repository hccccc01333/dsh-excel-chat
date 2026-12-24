# dsh-excel-chat — talk to Excel, get the work done

**[简体中文](README.md) | English**

[![npm version](https://img.shields.io/npm/v/dsh-excel-chat?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/dsh-excel-chat)
[![GitHub release](https://img.shields.io/github/v/release/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/releases)
[![tests](https://img.shields.io/github/actions/workflow/status/hccccc01333/dsh-excel-chat/test.yml?branch=master&label=tests&style=flat-square&logo=githubactions&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/actions/workflows/test.yml?query=branch%3Amaster)
[![license](https://img.shields.io/github/license/hccccc01333/dsh-excel-chat?style=flat-square&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![dsh.so risk rating and install verification](https://www.dsh.so/badge/dsh-excel-chat.svg)](https://www.dsh.so/artifact/dsh-excel-chat/)

[![DSH compatibility](https://img.shields.io/badge/DSH-%3E%3D0.1.0--rc.5%20%3C0.4.0--0-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
[![Node.js >= 24.9](https://img.shields.io/badge/Node.js-%3E%3D24.9-339933?style=flat-square&logo=nodedotjs&logoColor=white)](package.json)
[![core platform: macOS | Linux | Windows](https://img.shields.io/badge/core%20platform-macOS%20%7C%20Linux%20%7C%20Windows-2F6BFF?style=flat-square)](#five-minute-start)

[![GitHub stars](https://img.shields.io/github/stars/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white&label=stars)](https://github.com/hccccc01333/dsh-excel-chat)
[![GitHub forks](https://img.shields.io/github/forks/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white&label=forks)](https://github.com/hccccc01333/dsh-excel-chat/forks)
[![issues welcome](https://img.shields.io/badge/issues-welcome-2ea44f?style=flat-square&logo=github&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2ea44f?style=flat-square&logo=git&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/pulls)

<sub>A third party ([dsh.so](https://www.dsh.so/artifact/dsh-excel-chat/)) statically scans each
release and verifies it installs and runs: currently **risk low**, 0 critical/high/medium
findings, no external credentials detected.</sub>

![dsh-excel-chat banner](assets/banner.png)

Work on Excel in plain language inside
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): say "add a margin
formula in column D, bold the header, freeze the first row, add a filter" and the agent
calls `excel_operate` to do it. Every edit is followed by an automatic formula check, and
you can also ask it to "find what's wrong with this sheet" and repair it. Everything
happens in the conversation — there is no Excel UI to memorise.

**TL;DR:** Edit Excel in plain language inside DeepSeek Harness, with automatic formula checks, cell-level diffs, and an audit log you can roll back.

What changed in each version is in the [CHANGELOG](CHANGELOG.md), and the release notes
are on [Releases](https://github.com/hccccc01333/dsh-excel-chat/releases).

![dsh-excel-chat capability overview](assets/feature-grid.png)

Want to see it run first? Clone the repo and run `npm run demo` — it walks the sample
workbook through **edit → check → repair → verify → output** and prints the engine's real
output. No model and no `dsh` install needed. Full output and the walkthrough are in
[Five-minute start](#five-minute-start).

<sub>The demo that used to sit here was recorded on 2026-08-15 (around v0.23). The UI and the
operation catalogue have both moved on since, so it had become more misleading than useful.
What updates with the version now is `npm run demo`, and a test pins its output — drop a
stage, or let the repair stop working, and the test goes red. A fresh UI recording is welcome.</sub>

## Why this exists

Most "let an AI edit my spreadsheet" setups stop at **doing the thing** — they write the
formula and report success. This one has two more steps after that, and those are the
reason it exists:

1. 🛡️ **It checks whether it broke anything.** Every operation is followed by a validation
   pass: column-pattern drift, hardcoded cells where the rest of the column has
   formulas, dead references, circular references. **It tells you, instead of leaving you
   to find out when you open Excel.**
2. 🔎 **It shows you the evidence.** Cell-level diffs, an audit log you can roll back, and a
   health report written into the workbook itself.

🧩 A third thing is easy to miss: **the core does not need Excel.** Formula validation and
repair, reading and writing cells, styles, summaries, joins and pivot tables are written
as plain XML and JavaScript, so they run on macOS and Linux too. Only the features that
genuinely drive Excel — charts, native pivot tables, PDF export — require Windows.

## What's new

**v0.47.2**（2026-12-23）· [Full changelog](CHANGELOG.md) · [Releases](https://github.com/hccccc01333/dsh-excel-chat/releases)
## Contents

- [Why this exists](#why-this-exists) · [What's new](#whats-new)
- [In action](#in-action-tool-result-cards) · [Architecture](#architecture) · [Five-minute start](#five-minute-start)
- [Tools](#tools) · [Benchmarks and reliability](#benchmarks-and-reliability)
- [Known limitations](#known-limitations) · [Links](#links)
- [Star History](#star-history) · [Contributing and feedback](#contributing-and-feedback) · [License](#license)

## In action (tool result cards)

| 🧭 Capability menu: hand it a file, get options | 💡 Data insight: problems found for you |
| --- | --- |
| ![excel_menu](assets/feature-menu.png) | ![excel_insight](assets/feature-insight.png) |

| 📊 Table preview: a real grid inline | 🩺 Formula check + auto-repair: the diff at a glance |
| --- | --- |
| ![excel_preview](assets/feature-preview.png) | ![excel_autofix](assets/feature-autofix.png) |

This one is **why you can let it touch your file**: one row of a formula column was silently
broken; it names the cell and fixes it. The cell, both formulas and the health score are the
engine's own output.

![A silently broken formula, found and repaired](assets/before-after.png)

The four previews are rendered from the actual JSON shape each tool returns, showing the new
cards as they appear inline in the message stream: capability menu, issue list, editable table,
and the before/after repair diff. Colors follow the host light/dark theme. Regenerate with
`node scripts/toolview-preview.mjs --render`; the data comes from the repository's sample.

## Architecture

```mermaid
flowchart LR
  U[User, plain language] --> H[DeepSeek Harness]
  H --> P["excel_profile / excel_read · structure overview / paged reads"]
  P --> M["excel_menu / excel_insight · capability menu / data insight"]
  M --> O["excel_operate / excel_task · operation DSL / multi-step / goal loop"]
  O --> V["excel_validate_formulas · formula check"]
  V -->|anomalies| R["excel_autofix / excel_repair_formulas · deterministic + LLM repair"]
  V -->|clean| OUT[Output workbook]
  R --> V2[Re-validate]
  V2 --> OUT
  OUT --> X["excel_explain_formula / excel_diff_workbook / excel_undo · explain / diff / rollback"]
```

The core loop is **understand → operate → verify → repair → re-verify → output**.
`excel_task`'s goal mode turns that loop into a **Plan → Act → Observe → Verify → Replan**
agent cycle.

## Five-minute start

### Step 1: see what it does (no `dsh` install)

Requires **Node ≥ 24.9** — tests execute TypeScript through Node's built-in type stripping.
No older version will run them.

```sh
git clone https://github.com/hccccc01333/dsh-excel-chat && cd dsh-excel-chat
npm install && npm run demo
```

`npm run demo` runs the whole loop on a copy of the sample workbook and prints the engine's
real output (the block below is an excerpt). The sample ships with Chinese data and headers, and the demo prints in the
workbook's language, so the output below is verbatim:

```text
① 改表   「按区域汇总金额，输出到新表」
         销售台账-汇总：A1「区域」 B1「金额 合计」/ 华东 / 华北 / 华南 / 总计
② 体检   编辑后自动体检：87 个单元格，14 条公式 —— 检出 1 处异常
         · 销售台账!G9  [reference-offset]
③ 修复   销售台账!G9   =E9*F8  →  =E9*F9
④ 复验   异常 0 —— 公式列重新一致
⑤ 输出   repaired.xlsx + the audit log (before and after, rollback-able)
```

Note step ②: that error was **already in the file** — you only asked for a summary, and it
found the problem on the way past. `examples/sales-ledger.xlsx` is the file in the
repository — **no real business data**, ten invented orders across three invented regions.
The demo runs on a temporary copy, so the file in the repository is never touched.

### Step 2: connect it to the conversation

Requires DeepSeek Harness (the `dsh` CLI or the desktop app).

```sh
dsh plugin --profile demo add dsh-excel-chat      # from npm
# or from GitHub:
# dsh plugin --profile demo add github:hccccc01333/dsh-excel-chat
# or a local bundle directory:
# dsh plugin --profile demo add ./bundle
dsh web --profile demo                             # open the conversation UI
```

<sub>**Want us to know someone is using it?** The official command reports nothing, so we
cannot see users — the plugin's [public install count](https://deepseek1024.com/plugins/hccccc01333/dsh-excel-chat)
is currently 0. The community store's tracked CLI fixes that: it is the **same command**
under a different name, and it additionally reports one **anonymous** install result — a
locally generated install ID, not an account and not a person.</sub>

> `npx dsh1024 plugin --profile demo add dsh-excel-chat`

<sub>It is a third-party tool (MIT, [source](https://github.com/imsai-sh/awesome-deepseek-harness-plugins)),
not a dependency of this project. Ignore this if you prefer — the official command always works.</sub>

Run the self-check once after installing, to confirm the host package isolation and the
engine are fine:

```sh
dsh-excel-chat-doctor                              # when installed globally / via npx
# or from inside the profile:
# ~/.dsh/profiles/demo/node_modules/.bin/dsh-excel-chat-doctor
```

Drag `examples/sales-ledger.xlsx` into the conversation and say three things to walk the whole
loop — **understand → act → verify → repair → re-verify → output**:

1. "Does this ledger have any problems?" — it points at the formula in the amount column
2. "Fix it" — the repair is followed by a re-check (deterministic, not the model's opinion)
3. "Summarise the amount by region, into a new sheet" — a summary sheet, bold header, frozen first row

Or say something else, or bring your own file:

- "Turn report.xlsx into a report: margin in column D, totals in column E, bold the header, freeze the first row, add a filter"
- "Check the formulas in column D of sales.xlsx and fix the wrong ones"
- "Build a pivot table by region summing the amount, then a bar chart"

**Another example: right formulas, wrong question**. `examples/cpa-comparison.xlsx`
holds two invented ad rows; column D is cost per conversion (`=B2/C2`, `=B3/C3`).
Below the table sit two summary formulas, `=AVERAGE(D2:D3)` and
`=SUM(B2:B3)/SUM(C2:C3)`, side by side. Both return 15 on the starting data,
yet only the second answers "what did one conversion cost the whole account?":

1. Change `C3` from 40 to 10: the simple average becomes 30, the account figure is 1200 ÷ 50 = 24;
2. Change `C3` to 0: `D3` can use `=IF(C3=0,"",B3/C3)` to stay blank, but the 400 in `B3` still counts toward account spend — 1200 ÷ 40 = 30.

The formula checker verifies reference consistency; it cannot decide which
metric answers your question. This example is about changing one input and
verifying the business meaning yourself. Regenerate with `npm run example:cpa`.

**Platform notes**: formula checking and repair, reading and writing cells, styling,
subtotals, merges and mail merge work across platforms. Chart creation and editing,
native pivot tables, chart PNG export and PDF export need Windows with a local Excel
install.

**Pinning a version**: `dsh plugin --profile demo add dsh-excel-chat@0.47.2` (omitting
the version gets `latest`).

**Switching the output language** (Chinese by default): add an override to your profile's
`cordis.patch.yml` — `- id: vera` / `config:` / `language: en`. Only the *messages* are
translated; data inside the workbook (subtotal labels, generated sheet names) is not,
because code keys off it. See [docs/usage.md](docs/usage.md).

The full guide is in [docs/usage.md](docs/usage.md); role-specific recipes (operations,
product, data analysis) are in [docs/roles.md](docs/roles.md).

## Tools

Grouped by **what you want to do**, not by source module.

### Look at the file first

| Tool | What it does |
|---|---|
| `excel_profile` | Quick look at a big sheet: detects the header, per-column type / missing / uniques / numeric range / frequent values / samples, and suggests a read range; together with `excel_read`'s `maxRows` paging it keeps a whole sheet from flooding the conversation with tokens |
| `excel_semantic_profile` | Semantic profile: classifies each column as time / dimension / measure / identifier, detects granularity, derived measures (formulas) and cross-sheet join keys; run it first for analysis tasks so the agent stops guessing "is region column B?" |
| `excel_read` | Exact reads: value / formula / type / number format / font / fill / alignment / merges / data validation, so you can see the cell state before editing |
| `excel_preview` | Table preview: renders the requested sheet or range as a Markdown table (visible inline) plus an HTML preview file. Answers "what does this table look like" |
| `excel_menu` | Can't describe what you want? Hand it a file and get a menu — a one-line summary of what's inside, then options for cleaning, filling blanks, reports, pivots, charts, health checks, notifications and role templates, each with example wording you can just pick |
| `excel_insight` | Data insight: a one-line summary plus heuristic checks for missing values, duplicates, outliers, negatives, stray whitespace and formulas, **analytical findings (a measure trending across periods, a measure concentrated in a few categories)**, and next-step suggestions. Answers "what's wrong with this sheet", "what is this sheet trending towards" and "summarise it for me" |
| `excel_find` | Workbook-wide find: literal, whole-cell or regex search across every sheet (or one named sheet), optionally case-sensitive and limited to values or formulas; returns sheet-qualified cell ids and the matched fragment without dumping whole sheets |

### Change the file

| Tool | What it does |
|---|---|
| `excel_operate` | Fine-grained Excel operations — **82 kinds**: values, row and column edits, sorting, report templates, pivot tables, joins, interval lookups, derived columns, conditional formatting, and most other formatting and structure operations. The full inventory is in the fold below. |

<details>
<summary><b><code>excel_operate</code>: the 82 operations (click)</b></summary>

Fine-grained Excel operations: set values, fill / series, insert and delete rows and columns, copy / move / transpose / values-only paste, format painter (copyStyle), formula-to-value (freezeFormulas), unique values (uniqueValues), rank column (rankColumn), sorting (multi-key / by fill or font colour / custom list), the `report` one-shot template (sort + subtotals + dynamic SUMIFS + filter + style + freeze + number format), subtotals, dynamic pivot-style summaries, two-dimensional crosstabs (crosstab), exact keyed backfill from a second table (joinSheets — VLOOKUP without formulas), advanced filters, styling (size / font / border / strikethrough / rotation / indent), data validation, conditional formatting (data bars / colour scales / icon sets), autofilter, structured tables, page setup, headers and footers (headerFooter), manual page breaks (rowPageBreaks), print titles (printTitles), defined names, freeze and unfreeze panes, zoom (setZoom), gridline toggle (showGridLines), formula view (showFormulas), hidden rows and columns (hideRows/hideColumns), row and column grouping (groupRows/groupColumns), content-based column widths (autoFitColumnWidths), hyperlinks (internal and external URLs), cell comments (addComment), per-row trend sparklines (addSparklines), embedded images (insertImage — png/jpeg/gif with explicit pixel size, implemented at the XML layer and cross-platform without Excel), CSV import and export (importCsv/exportCsv, export guards against formula injection by default), find and replace, sheet protection (fine-grained permissions), mail merge, sheet management (add / rename / delete / duplicate / hide / tab colour / reorder via moveSheet), document properties and recalculate-on-open (setWorkbookProperties), merge, unmerge all (unmergeAll), data cleaning (dedupe / fill missing / remove empty rows and columns / trim / case conversion / fullwidth-to-halfwidth / split columns by delimiter or fixed width / range clearing via clearRange), whole-row conditional highlighting (highlightRows) and two-table fuzzy matching (fuzzyMatch); formulas are re-validated afterwards and an audit log is written

</details>

| `excel_task` | Two modes: `steps` multi-step orchestration (each step validates and auto-repairs formulas); `goal` agent loop (LLM plans steps → executes → verifies → replans when not achieved, up to maxRounds) |
| `excel_undo` | Rolls back an edit using the `.patch.json` audit log `excel_operate` writes |

### Formula checks and repair (the point of this project)

| Tool | What it does |
|---|---|
| `excel_validate_formulas` | Silent formula error detection: column pattern drift, structure mismatches, hardcoded cells, empty gaps, circular references, and error values such as `#REF!` / `#DIV/0!` |
| `excel_autofix` | One-call self-healing loop: check → deterministic repair (optionally LLM) → re-check → plain-language report, writing a repaired copy with a hidden health-report sheet (disable with `healthReport:false`) |
| `excel_repair_formulas` | Deterministic repair plus optional LLM repair (`useLlm` / `autoTable` / `oraclePath` / `outPath`), writing a repaired copy and re-validating |
| `excel_health_report` | Writes the formula health check into the workbook itself: a hidden `_dsh_体检报告` sheet with a score, the anomaly list and a timestamp, so the report travels with the file |
| `excel_find_errors` | Lists every **error-value** cell (`#DIV/0!` / `#N/A` / `#NAME?` / `#NULL!` / `#NUM!` / `#REF!` / `#VALUE!` / `#GETTING_DATA`) with the formula that produced it and a count per error code. Distinguishes real error values from text that happens to read the same way, and can be limited to one sheet |
| `excel_explain_formula` | Plain-language formula explanation: parsed functions (SUMIFS/VLOOKUP/IF/date/text/statistics), referenced ranges, cross-sheet references. Answers "what does this formula mean" |
| `excel_compile_formula` | Formula IR (binary / ratio / aggregate / function: VLOOKUP, IF, XLOOKUP, statistics, dates, …) → a deterministic Excel formula |
| `excel_trace` | Traces a cell's formula dependency chain: precedents (what it reads) and dependents (what reads it), with a configurable depth. Excel's trace arrows are UI state that is never written to the file, so the chain is returned as data, with each cell's current value and depth, and circular references reported |

### Diff, charts and export

| Tool | What it does |
|---|---|
| `excel_diff_workbook` | Cell-level diff between two workbooks |
| `excel_validate_charts` | Chart structure validation: type, series, missing cells, two-dimensional ranges, date ordering |
| `excel_validate_charts_visual` | Excel PNG export plus a visual LLM review |
| `excel_create_chart` | Create a chart with local Excel: data range, type, title (Windows) |
| `excel_modify_chart` | Modify chart parameters: type, title, legend, axes (Windows) |
| `excel_export_charts` | Export charts to PNG with local Excel (Windows) |
| `excel_create_pivot` | Native pivot table (pivotCache + pivotTable): multiple row fields, column fields, report filters and value fields (sum / count / average / max / min), generated by Excel and refreshable (Windows) |
| `excel_export_pdf` | Export a workbook or a single sheet to PDF through Excel COM (Windows; opens read-only and leaves the source file untouched) |

## Benchmarks and reliability

Depth and reliability: the self-built ExcelBench lite corpus now has 146 workplace tasks,
covering 75 of 82 operations. **On the current corpus, `hy4-flash-free` scored 87.0% with
4 Replan failures** (3 rounds, OpenCode Go endpoint). The old 88.9% (`step-5-preview-free`)
was measured on 144 tasks, and the earlier 86% (glm-5.3-flash) and 52% (DeepSeek baseline)
came from a 100-task corpus; different models and question sets **are not directly comparable** —
they are kept as history only.
**The per-run results table is [docs/benchmark-results.md](docs/benchmark-results.md)**
— generated from raw run output, and you can run a row yourself. The metrics and failure
attribution are in
[docs/benchmark.md](docs/benchmark.md). The design and measurements of the editable Excel
panel are in [docs/web-panel.md](docs/web-panel.md).

## Example

`D4 = B4-C3` inside a column where every other row is `=B[row]-C[row]` is reported as a
`reference-offset` anomaly with confidence = majority support fraction (e.g. 3/4 = 0.75).

The tool accepts either `cells` (a map) or `path` (an absolute `.xlsx` path) — exactly one.

## Links

- npm: <https://www.npmjs.com/package/dsh-excel-chat>
- GitHub: <https://github.com/hccccc01333/dsh-excel-chat>
- Community listing: [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)

## Known limitations

- Formula parsing is a lightweight scanner, not a full grammar: quoted strings are stripped and
  cell-like tokens followed by `(` are treated as function names. The awkward shapes that
  approach invites — `1E5` ahead of a real reference, a quote doubled inside a string, `LOG10`
  — are pinned by tests in `tests/formula.test.ts` rather than left to chance. A boundary
  review found every pinned case parses correctly today, so the scanner stays lightweight
  rather than being replaced; the tests keep that claim honest.
- Whole-column references (`Sales!$H:$H`) and ranges over 10,000 cells now resolve against **cells present in the workbook** rather than yielding no or corner-only edges. Cells that are merely possible in Excel's grid are not invented; empty cells outside the used area remain invisible to `excel_trace`.
- **The web panel edits the sheet you pick in our tabs.** The grid library's edit event
  carries no sheet identity, so the panel disables its bottom bar and renders its own tab
  strip, handing the grid exactly one sheet at a time. The address is unambiguous, and the
  library's browser-only rename/add/delete tabs can no longer misdirect an edit. Tools and
  the CLI are unaffected.
- **Undo restores the file and the panel for in-place edits.** The grid caches the value it
  replaced before `/excel-set` and puts it back after `/excel-undo`, so the card no longer
  shows the old edited value. This is a local display overlay, not a fresh read: an external
  change to the file still needs a new `excel_read` / `excel_preview` result.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=hccccc01333/dsh-excel-chat&type=Date)](https://star-history.com/#hccccc01333/dsh-excel-chat&Date)

## Contributing and feedback

Found a bug or have a feature idea? Open an [issue](https://github.com/hccccc01333/dsh-excel-chat/issues), or send a [pull request](https://github.com/hccccc01333/dsh-excel-chat/pulls). Read [CONTRIBUTING.md](CONTRIBUTING.md) (Chinese) first for the test, build-artifact and docs-sync rules.

If this plugin saves you a formula hunt or a diff review, please give the repo a [⭐ star](https://github.com/hccccc01333/dsh-excel-chat), so more people using spreadsheets in DeepSeek Harness can find it.

## License

MIT © 2026 dsh-excel-chat contributors · [LICENSE](LICENSE)
