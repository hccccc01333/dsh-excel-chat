# DSH ExcelChat · Edit workbooks and recover tables from screenshots

Use plain language in **DeepSeek Harness** to edit Excel files, check formulas and inspect cell-level changes. With **ReSheet**, you can also start from a screenshot, edit a number on the image and export a recalculating workbook.

[简体中文](https://github.com/hccccc01333/dsh-excel-chat/blob/master/bundle/README.md) · [GitHub](https://github.com/hccccc01333/dsh-excel-chat) · [Release notes](https://github.com/hccccc01333/dsh-excel-chat/releases)

[![npm version](https://img.shields.io/npm/v/dsh-excel-chat)](https://www.npmjs.com/package/dsh-excel-chat)
[![GitHub release](https://img.shields.io/github/v/release/hccccc01333/dsh-excel-chat)](https://github.com/hccccc01333/dsh-excel-chat/releases)
[![license](https://img.shields.io/github/license/hccccc01333/dsh-excel-chat)](https://github.com/hccccc01333/dsh-excel-chat/blob/master/LICENSE)

## Install

Install this plugin into the DeepSeek Harness profile you use. Replace `demo` with your profile name. The core spreadsheet tools run on Node.js 24.9+ without a local Excel installation.

```sh
dsh plugin --profile demo add dsh-excel-chat
dsh web --profile demo
```

Restart an already running DSH session after installation. Run `/excel-doctor` if the tools are missing.

## Try ReSheet with a sales screenshot

![Sample sales table showing unit prices, quantities, costs and margins](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/examples/resheet-sales.png)

1. [Open the sample PNG](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/examples/resheet-sales.png) and attach it to a DSH conversation. You can also provide its absolute local path.
2. Ask **“Recover this screenshot as an editable Excel workbook. Check the formulas and flag uncertain readings.”**
3. Open the ReSheet card and double-click the quantity in **C2**. Change **50** to **60** and press Enter.

| Product A | Sales | Total cost | Profit | Margin |
| --- | ---: | ---: | ---: | ---: |
| 50 units | 5,000 | 3,000 | 2,000 | 40% |
| 60 units | 6,000 | 3,600 | 2,400 | 40% |

Open **Calculator** to try a 10% unit cost reduction before applying it. Choose **Export Excel** to save formulas such as `=B2*C2`. The **Original** sheet keeps the initial transcription.

**Check the evidence.** A screenshot shows results, so several formulas may fit. Review mismatches before relying on the output. [Try a sample with a conflicting total](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/examples/resheet-conflict.png).

The default vision mode sends the screenshot to your configured vision service. For sensitive material, use a local file path with Windows `local` OCR. Pasting an image in chat may also send it to the chat model. [Recognition options and privacy](#resheet-screenshot-recovery).

## Working with an existing workbook

Ask “Add a margin formula, freeze the header and show the changed cells.” ExcelChat checks for broken references, inconsistent formulas and hardcoded values after edits. Use `/excel-undo` to roll back the last audited operation.

### Slash commands

| Command | What it does |
| --- | --- |
| `/excel-set` | Set one cell directly, bypassing the planner — the fastest path |
| `/excel-undo` | Roll back the last `excel_operate` edit from its audit log |
| `/excel-doctor` | Self-check: is the plugin loaded, how many tools registered, is the bundle compatible with this dsh |

If the tools never show up, run the self-check first — it separates "the plugin was never
loaded" from "it loaded but registration failed":

```sh
dsh-excel-chat-doctor                                    # when installed globally / via npx
~/.dsh/profiles/demo/node_modules/.bin/dsh-excel-chat-doctor
```

### Switching language

Output is Chinese by default. Every message a person reads follows this switch: health
reports, data insights, the capability menu, repair summaries, operation warnings, formula
explanations, verification results, planner salvage/validation notes, failure attribution,
doctor output, and the three slash-command descriptions. Add an override to your profile's
`cordis.patch.yml` to switch it to English:

```yaml
- id: vera
  config:
    language: en        # zh (default) | en
```

**Data inside the workbook is never translated.** Subtotal labels (`总计`), generated sheet
names (`-汇总`) and preset names are artifacts written into the file, and code keys off
them — `patterns.ts` identifies and skips summary rows by matching `总计`/`小计` — so
translating them would silently change behaviour. Your own sheet names, column names and
cell contents are of course left exactly as they are.

## Things you can say

- "Turn report.xlsx into a report: margin in column D, totals in column E, bold the
  header, freeze the first row, add a filter"
- "Check whether the formulas in sales.xlsx are wrong and fix them"
- "Build a pivot table by region and a bar chart"
- "What's wrong with this sheet?" — runs data insight plus the formula check first, then
  suggests next steps
- "Show me this file first" — column types, missing values, uniques, samples and a
  suggested read range

## Reliability

A self-built evaluation corpus of 100 workplace tasks
([ExcelBench lite](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark.md):
editing / analysis / formulas / multi-step workflows). In goal mode with glm-5.3-flash the
measured task success rate is **86%** (DeepSeek baseline 52%). The
[per-run results table](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark-results.md)
is generated from raw run output and anyone can add a row; the failure attribution, the
re-test method and the known limitations are all written up in the evaluation document.
423 unit tests pass.

## ReSheet screenshot recovery

Paste a single table screenshot into DSH and ask for an editable Excel workbook. Expand the `excel_resheet` card to compare the image and sheet. Click either view to locate a cell in both. Double-click a cell, edit its value or formula and press Enter. Column confirmation skips mismatches and prior edits. Expand the workbench, jump to inputs or changed cells, and undo or redo the latest edit.

In the default vision mode the image goes to the selected service. To use a separate DSH vision route, set both options below in your profile's `cordis.patch.yml`. Omit both to reuse the session model. If the chat model rejects images, send the absolute local image path in a text message.

```yaml
- id: vera
  config:
    visionProvider: "your-vision-provider"
    visionModel: "your-vision-model"
```

- `excel_resheet` accepts pasted screenshots or ordered absolute paths in `images`. Set `inferFormulas: false` to recover values only. Single-image requests in the same conversation can reuse the original recognition for the same attachment, model and inference settings. Pass `fresh: true` to read it again.
- `excel_review_recovery` inspects the evidence and candidates. Scores rank alternatives. Ambiguity, insufficient evidence and conflicts keep the recognized value.
- `excel_recalculate` previews changes by default. For example, use `column: "E"` and `factor: 0.9` to simulate a 10% unit cost reduction. Only `commit: true` updates the sheet. Formulas support local arithmetic, parentheses and single-range SUM, AVERAGE, MAX and MIN.
- `excel_resheet_export` creates a new .xlsx in the home directory or at a new absolute `outPath`. ReSheet contains current values and formulas. Original keeps the recognized text. Pass the returned `outputPath` to existing ExcelChat tools.

Reuse the returned `recoveryId` within the original session. Once the workbench shows “Saved locally”, reopen the original conversation card after a restart to resume editing, undo or redo. The most recent 16 results stay in memory. Older drafts load on demand. If the DSH image attachment is missing, you can still edit and export the sheet.

For tall PNG or JPEG tables (48+ rows) with reliable rules, ReSheet can use the host’s Sharp decoder to split a single image along full row boundaries. It processes up to eight sections, two at a time, with at most two extra requests for malformed or incomplete sections. Each section is stored as a DSH attachment and sent to the configured vision route, consuming provider quota. Set `segmentReSheet: false` for single-request mode. Unsupported layouts fall back to one image. ReSheet checks dimensions before joining, keeps repeated rows and evaluates formulas on the whole sheet. On long tables, type a cell address to the left of the formula bar and press Enter to jump in both views.

By default, `<DSH_HOME>/storages/excel-chat/resheet.sqlite` (usually under `~/.dsh`) stores recognized text, attachment references, formulas and edits locally. The database has no additional encryption and persists after conversation removal. Set `persistReSheet: false` in plugin configuration to disable local draft reads and writes and retain existing records. Export temporary drafts before restarting or opening many other sheets. Upload screenshots again for memory-only cards from earlier versions.

**Calculator**. Adjust several inputs together using sliders or numeric fields. Choose relative changes for eligible detail rows (quantities may be fractional) or exact values for one row. Profit margin is revenue-weighted. Compare up to three temporary plans and select one to restore its inputs. Switching scope, editing or closing clears comparisons. Previews run locally. Apply to sheet writes one undoable batch, which you can then export.

The calculator uses common numeric inputs and results from active same-row formulas. It excludes summaries, unresolved rows and rows without eligible formulas. Call `excel_review_recovery` without an address to inspect `calculator`. Pass `adjustments: [{column:"C",factor:1.2},{column:"E",factor:0.9}]` to `excel_recalculate` for a 20% volume increase and 10% unit cost reduction. Alternatively set `row: 2` and `adjustments: [{column:"B",value:120}]` for B2. Supply percentages as fractions in API calls and as percent numbers in the single-row controls.

**Vertical stitching**. Paste 2–6 screenshots of the same table in one message, ordered from top to bottom. Each image uses the vision service. Keep columns in order and optionally repeat the full header. For automatic stitching include a unique exact overlap with at least two distinct records, each unique on both pages with at least two nonempty cells. Other duplicates stay intact. The final sheet supports up to 2,000 rows, 64 columns and 12,000 cells.

If ambiguous, resend with explicit counts of matching data rows per adjacent pair, excluding headers. For example, `overlapRows: [2, 0]` joins three pages and keeps every detail row at the second boundary. Switch images to inspect shared rows. The exported Sources tab maps each image row to its workbook row. Replace `--corpus 1000` below with `--stitch` to test two images, cross-page totals and Excel readback.

**Recognition modes**. Set `resheetMode` on the plugin or pass `mode` to `excel_resheet`. Omitting it or using `auto` follows the profile.

- `vision` (default) sends each image or long-table segment to the vision route. Supports PNG, JPEG, WebP and GIF.
- `local` uses Windows OCR at multiple scales without a vision model. With this profile setting the tool cannot switch to network recognition.
- `hybrid` sends only crops of flagged cells and suspected arithmetic mismatches, up to 12 cells and one quarter of the grid per image. Clean pages skip review. The hybrid profile forbids whole-image vision calls. A failed review keeps local readings. Disagreements require manual confirmation. The optional OCR worksheet records the evidence.

Local and hybrid recognition need Windows OCR language support and the host's Sharp component. Use one clearly ruled rectangular table per PNG or JPEG, up to 6 megapixels and 2,000 nonempty cells per image. Check IDs, decimals and percentages, especially in compressed images or complex layouts. No Python is required.

Local OCR makes additional checks for isolated characters and short numbers. In numeric columns, corrections to S/5, minus signs and decimal points in percentages require matching strokes in the image. A digit among single letters is flagged for review. Select a cell or open the exported OCR sheet to inspect the readings. Blurred runs of digits can still be missed.

Local and hybrid modes use text edges, contrast and row height to decide whether to enhance a local copy. Hybrid review prioritizes calculation conflicts, suspect inputs to those calculations and headers. For low-quality screenshots, each selected crop travels alongside its enhanced copy in a single request per screenshot. Remaining flagged cells stay available for manual review. When readings differ, “Use enhanced value” and “Use reviewed value” both insert literal values. The exported OCR sheet retains the enhanced readings.

**Correcting a transcription.** Select a cell and open “Correct transcription” to enter the text shown in the screenshot. You can also confirm the original reading or use a local enhancement or vision suggestion. Select multiple suggestions under “Check vision suggestions” and undo them as a batch. ReSheet checks fields and formulas against the corrected readings before reapplying manual edits and scenario values. Arithmetic conflicts still require review. “Keep original” pins the initial value. Double-click edits and scenarios leave the transcription unchanged. Original retains the initial readings and OCR records the confirmed text and its source.

These limits apply to ReSheet recognition. Pasted images may already reach the chat model. For sensitive images use a local path with `resheetMode: local`. Paths remain part of the conversation. The initial local or hybrid tool reply omits recognized cell text. Subsequent review, calculation and export calls can return data. DSH 0.3 uses the session API. Older hosts may log slash command results.

## Tools

**Understanding a file**

- `excel_read` — exact cell state (value / formula / type / format / merges / data validation)
- `excel_profile` — quick look at a big sheet: headers, per-column type / missing / uniques / range / samples, plus a suggested read range
- `excel_semantic_profile` — semantic profile: column roles (time / dimension / measure / identifier), granularity, cross-sheet join keys
- `excel_menu` — can't describe what you want? Get a menu: a one-line summary plus options for cleaning, reports, pivots, charts and more
- `excel_insight` — data insight: summary plus checks for missing values, duplicates, outliers, negatives, stray whitespace, and next-step suggestions
- `excel_preview` — table preview: a Markdown table inline in the conversation, plus an HTML preview file

**Formulas**

- `excel_validate_formulas` — silent formula errors (column pattern, hardcode, empty gaps, circular references, error values)
- `excel_compile_formula` — Formula IR → a deterministic Excel formula
- `excel_explain_formula` — plain-language explanation of a formula (functions, referenced ranges, cross-sheet references)
- `excel_trace` — dependency chain: precedents (what it reads) and dependents (what reads it), with a configurable depth
- `excel_find_errors` — every error-value cell, with the formula that produced it and a count per error code
- `excel_repair_formulas` — deterministic repair plus optional LLM repair, writing `.repaired.xlsx` and re-validating (with `autoTable` to detect the header row)
- `excel_autofix` — one-call self-healing: check → repair → re-check → plain-language report, with a hidden health-report sheet
- `excel_health_report` — writes the health check into the workbook itself (hidden sheet: score plus anomaly list)

**Operations and tasks**

- `excel_operate` — workplace-grade Excel operations: set values (with type inference),
  fill / series, insert and delete rows and columns, copy / move / transpose, format
  painter, formula-to-value, sorting (multi-key, by colour, custom list), the `report`
  one-shot template, subtotals, dynamic pivot-style summaries, crosstabs, two-table keyed
  backfill, advanced filters, styling, data validation, conditional formatting, autofilter,
  structured tables, image embedding, CSV import/export (export guards against formula
  injection by default, import reverses it), page setup, headers and footers, defined
  names, frozen panes, hidden rows and columns, row and column grouping, hyperlinks,
  comments, sparklines, find and replace, sheet protection, mail merge, data cleaning
  (dedupe / fill blanks / split columns / case / fullwidth-to-halfwidth) and fuzzy
  matching; formulas are re-validated afterwards and an audit log is written
- `excel_task` — multi-step orchestration (each step is checked and repaired) plus a
  **goal loop** (LLM plans → executes → verifies → replans when the goal is not met)
- `excel_undo` — rolls back an `excel_operate` edit from the audit log (restoring cell
  types as well as values)
- `excel_diff_workbook` — cell-level diff between two workbooks

**Charts and export**

- `excel_validate_charts` — chart structure validation
- `excel_validate_charts_visual` — Excel PNG export plus a visual LLM review (Windows)
- `excel_create_chart` / `excel_modify_chart` — create and modify charts with local Excel
  (type, title, legend, axes; Windows)
- `excel_create_pivot` — native pivot table (multiple row/column fields, filters and value
  fields; Windows)
- `excel_export_charts` — export charts to PNG with local Excel (Windows)
- `excel_export_pdf` — export a workbook or a single sheet to PDF with local Excel (Windows)

## In action

| Formula check + auto-repair: the diff at a glance | Data insight: problems found for you |
| --- | --- |
| ![excel_autofix](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/feature-autofix.png) | ![excel_insight](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/feature-insight.png) |

![A silently broken formula, found and repaired](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/before-after.png)

Both screenshots come from a real model calling the tools inside DeepSeek Harness Web and
the result being rendered inline in the message stream. More screenshots, a demo
animation and the architecture notes are on the
[GitHub repository](https://github.com/hccccc01333/dsh-excel-chat).

## Documentation

- [Full usage guide](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/usage.md) (scenarios, parameters, platform limits, FAQ)
- [Evaluation method and results](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark.md)
- [Changelog](https://github.com/hccccc01333/dsh-excel-chat/blob/master/CHANGELOG.md)

## Development

```sh
npm run build      # runs automatically via prepare when installing from source
node --test tests/*.test.ts
```

License: MIT
