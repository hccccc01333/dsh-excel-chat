/**
 * Language for the text a person reads: health reports, insights, the
 * capability menu, repair summaries, operation warnings, doctor output.
 *
 * The plugin's output is authored in Chinese and translated here. A deployment
 * switches it with the plugin's `language` config option (see the README) rather
 * than hard-coding the choice at every call site.
 *
 * Two decisions worth knowing before adding an entry:
 *
 * 1. **The catalog is keyed by the Chinese source text**, not by invented keys.
 *    Call sites stay readable, and a string nobody has translated yet degrades
 *    to its Chinese original instead of to a missing-key marker. Interpolated
 *    values become `{name}` placeholders so one entry serves every call.
 *
 * 2. **Workbook *data* is out of scope, only *messages* are translated.**
 *    Subtotal labels (`总计`), generated sheet names (`-汇总`) and preset names
 *    are written into the file, not shown as text, and other code keys off them
 *    — `patterns.ts` skips summary rows by matching `/^(总计|小计)$/`, so
 *    translating that label would silently stop the check from skipping them.
 *    The same goes for the planner prompt in `llm-planner.ts`: it is model
 *    input with tuned few-shot examples, and the model reads both languages.
 */
export type Language = 'zh' | 'en'

const EN: Record<string, string> = {
  // diagnostics
  '（还有 {count} 个）': ' (+{count} more)',
  '找不到图表类型': 'chart type not found',
  '不支持的图表类型：{type}': 'unsupported chart type: {type}',
  '图表没有数据系列': 'chart has no series',
  '第 {index} 个系列没有数值引用': 'series {index} has no values reference',
  '第 {index} 个系列没有分类引用': 'series {index} has no categories reference',
  '第 {index} 个系列（{role}）的区间无效：{ref}': 'series {index} {role} has an invalid range: {ref}',
  '第 {index} 个系列（{role}）的区间是二维的：{ref}': 'series {index} {role} range is two-dimensional: {ref}',
  '第 {index} 个系列（{role}）引用了不存在的单元格：{cells}{more}': 'series {index} {role} references missing cells: {cells}{more}',
  '第 {index} 个系列的分类不是日期升序': 'series {index} categories are not date-ascending',
  '缺少槽位 {slot}；该列应为 {expected}': 'missing slot {slot}; column expects {expected}',
  '槽位 {slot} 偏离列模式：应为 {expected}，实际为 {actual}': 'slot {slot} deviates from column pattern: expected {expected}, actual {actual}',
  '公式列里出现数值 {content}（公式行为 {min}-{max}）': 'numeric value {content} inside formula column (formula rows {min}-{max})',
  '公式行 {from} 与 {to} 之间存在空单元格': 'empty cell between formula rows {from} and {to}',
  '单元格含 Excel 错误值 {token}': 'cell contains Excel error {token}',
  '循环引用：{cycle}': 'circular reference: {cycle}',
  // verifier.ts — sheet-level assertions
  '{sheet} 不存在': 'sheet {sheet} does not exist',
  '冻结窗格 期望 {expected} 实际 {actual}': 'frozen pane: expected {expected}, found {actual}',
  '第 {row} 行隐藏 期望是': 'row {row} hidden: expected yes',
  '{column} 列隐藏 期望是': 'column {column} hidden: expected yes',
  '{column} 列宽 期望 {expected} 实际 {actual}': 'column {column} width: expected {expected}, found {actual}',
  '未设置': 'not set',
  '第 {row} 行高 期望 {expected} 实际 {actual}': 'row {row} height: expected {expected}, found {actual}',
  '{sheet} 的表级断言没有声明任何条件': 'the sheet assertion for {sheet} declares no condition to check',
  '{sheet} 表级断言通过': 'sheet {sheet}: layout assertions passed',
  '{sheet} 表级断言未通过：{failures}': 'sheet {sheet}: layout assertions failed — {failures}',
  // verifier.ts — sheet-level assertions, second batch
  '保护 期望 {expected} 实际 {actual}': 'protection: expected {expected}, found {actual}',
  '是': 'yes',
  '否': 'no',
  '标签色 期望 {expected} 实际 {actual}': 'tab colour: expected {expected}, found {actual}',
  '筛选范围 期望 {expected} 实际 {actual}': 'autofilter range: expected {expected}, found {actual}',
  '{cell} 批注 期望 {expected} 实际 {actual}': '{cell} comment: expected {expected}, found {actual}',
  '{cell} 超链接 期望 {expected} 实际 {actual}': '{cell} hyperlink: expected {expected}, found {actual}',
  '第 {row} 行分组层级 期望 {expected} 实际 {actual}': 'row {row} outline level: expected {expected}, found {actual}',
  '{column} 列分组层级 期望 {expected} 实际 {actual}': 'column {column} outline level: expected {expected}, found {actual}',
  '图片数 期望 {expected} 实际 {actual}': 'image count: expected {expected}, found {actual}',
  '表格 {name} 存在 期望是': 'table {name} exists: expected yes',
  '{cell} 数据验证 期望 {expected} 实际 {actual}': '{cell} data validation: expected {expected}, found {actual}',
  '纸张方向 期望 {expected} 实际 {actual}': 'page orientation: expected {expected}, found {actual}',
  '页眉 期望 {expected} 实际 {actual}': 'header: expected {expected}, found {actual}',
  '网格线 期望 {expected} 实际 {actual}': 'gridlines: expected {expected}, found {actual}',
  '显示': 'shown',
  '隐藏': 'hidden',
  '缩放 期望 {expected} 实际 {actual}': 'zoom: expected {expected}, found {actual}',
  '工作表状态 期望 {expected} 实际 {actual}': 'sheet state: expected {expected}, found {actual}',
  // verifier.ts — workbook-level assertions and merged ranges
  '合并区 期望 {expected} 实际 {actual}': 'merged ranges: expected {expected}, found {actual}',
  '工作表顺序 期望 {expected} 实际 {actual}': 'sheet order: expected {expected}, found {actual}',
  '文档标题 期望 {expected} 实际 {actual}': 'document title: expected {expected}, found {actual}',
  '文档作者 期望 {expected} 实际 {actual}': 'document creator: expected {expected}, found {actual}',
  '工作簿级断言通过': 'workbook-level assertions passed',
  '工作簿级断言未通过：{failures}': 'workbook-level assertions failed — {failures}',
  '工作簿级断言没有声明任何条件': 'the workbook-level assertion declares no condition to check',
  '名称 {name} 期望 {expected} 实际 {actual}': 'name {name}: expected {expected}, found {actual}',
  '未定义': 'not defined',
  '条件格式 {range} {type} 存在 期望是': 'conditional format {range} of type {type}: expected present',
  '重复标题行 期望 {expected} 实际 {actual}': 'repeating title rows: expected {expected}, found {actual}',
  '重复标题列 期望 {expected} 实际 {actual}': 'repeating title columns: expected {expected}, found {actual}',
  '手动分页符 期望 {expected} 实际 {actual}': 'manual row page breaks: expected {expected}, found {actual}',
  '读不到工作表 XML': 'the sheet XML could not be read',
  // operations.ts — the unpreserved-content gate
  '这个文件含有本插件无法保留的内容：{features}。原地编辑会永久丢失它们，因此已拒绝写入，原文件未改动。要么把 output 指向另一个文件（原文件保留），要么在确认可接受损失后显式传入 onUnpreserved: "allow"。':
    'This workbook contains parts this plugin cannot preserve: {features}. Editing it in place would lose them permanently, so the write was refused and the original is unchanged. Either point `output` at a different file (the original is kept), or pass `onUnpreserved: "allow"` once you accept the loss.',
  '这个文件含有本插件无法保留的内容，编辑后会丢失：{features}。（已显式确认，继续写入。）':
    'This workbook contains parts this plugin cannot preserve, and they will be lost: {features}. (Explicitly confirmed — writing anyway.)',
  '这个文件含有本插件无法保留的内容，输出副本里不会有它们：{features}。原文件未改动。':
    'This workbook contains parts this plugin cannot preserve, and they will not appear in the output copy: {features}. The original is unchanged.',
  // analysis.ts
  '{sheet} 的 {measure} 按 {time} 呈{direction}趋势：从 {first} 的 {from} 到 {last} 的 {to}（{change}），{consistent}/{steps} 期同向。':
    '{sheet}: {measure} trends {direction} by {time} — from {from} in {first} to {to} in {last} ({change}), {consistent} of {steps} steps in the same direction.',
  '上升': 'up',
  '下降': 'down',
  '{sheet} 的 {measure} 集中在少数 {dimension}：{top} 占 {topShare}，前三占 {top3Share}（共 {count} 项）。':
    '{sheet}: {measure} is concentrated in a few {dimension} — {top} is {topShare} and the top three are {top3Share} (of {count}).',
  // insight.ts
  '发现趋势：可用 excel_create_chart 画折线图，或 report 做汇总表。':
    'A trend was found: excel_create_chart can draw it as a line chart, or report can summarise it.',
  '发现集中度：可用 crosstab 做二维对比，或 highlightRows 把头部项标出来。':
    'Concentration was found: crosstab can compare the dimensions, or highlightRows can mark the leading entries.',
  // operation warnings
  'dedupeRows 从 {sheet} 删除了 {count} 个重复行': 'dedupeRows removed {count} duplicate row(s) from {sheet}',
  'fillMissing 填充了 {count} 个空单元格': 'fillMissing filled {count} cell(s)',
  'removeEmptyRows 在 {range} 删除了 {count} 个完全空白的行': 'removeEmptyRows removed {count} fully empty row(s) in {range}',
  'removeEmptyColumns 在 {range} 删除了 {count} 个完全空白的列': 'removeEmptyColumns removed {count} fully empty column(s) in {range}',
  'trimText 清理了 {count} 个单元格的空白': 'trimText trimmed {count} cell(s)',
  'changeCase 把 {count} 个单元格转换为 {mode}': 'changeCase converted {count} cell(s) to {mode}',
  'normalizeText 规范化了 {count} 个单元格': 'normalizeText normalized {count} cell(s)',
  'splitColumn 把 {rows} 行拆成最多 {max} 列（{mode}）': 'splitColumn split {rows} row(s) into up to {max} columns ({mode})',
  'highlightRows 在 {range} 高亮了 {count} 行': 'highlightRows highlighted {count} row(s) in {range}',
  'fuzzyMatch 在阈值 {threshold} 下匹配了 {matched}/{total} 行': 'fuzzyMatch matched {matched}/{total} source row(s) at threshold {threshold}',
  'hideRows 被截断到已用范围（第 {row} 行）': 'hideRows clamped to the used range (row {row})',
  'groupRows 被截断到已用范围（第 {row} 行）': 'groupRows clamped to the used range (row {row})',
  'transpose 复制了值和公式（样式不会被转置）': 'transpose copied values and formulas (styles are not transposed)',
  'uniqueValues 提取了 {count} 个不重复值': 'uniqueValues extracted {count} distinct value(s)',
  'unmergeAll 从 {sheet} 移除了 {count} 个合并区域': 'unmergeAll removed {count} merged range(s) from {sheet}',
  'findReplace 替换了 {count} 处': 'findReplace replaced {count} occurrence(s)',
  'autoFilter 按 {count} 条条件隐藏了 {hidden} 行': 'autoFilter hid {hidden} row(s) using {count} criterion/criteria',
  'addChart 在 {sheet} 添加了 {type} 图表': 'addChart added a {type} chart to {sheet}',
  'deriveColumn 写入了 {count} 个公式': 'deriveColumn wrote {count} formulas',
  'lookupApprox 回填了 {count} 个单元格': 'lookupApprox filled {count} cells',
  'pivot 在 {sheet} 创建了原生透视表': 'pivot created a native pivot table on {sheet}',
  'setCellProtection 更新了 {range} 的单元格保护': 'setCellProtection updated cell protection for {range}',
  'merge 按 {column} 合并了 {count} 段相同值': 'merge combined {count} runs of equal values in column {column}',
  'sortRange 移动了单元格内容；区间之外的公式仍指向原地址': 'sortRange moved cell content; formulas outside the range still point to their original addresses',
  'subtotal 按分组列聚合；请先按该列排序，否则分组不正确': 'subtotal groups data by the group column; sort the range by that column first for correct grouping',
  'crosstab 在 {sheet} 生成了 {rows}x{cols} 的交叉表（{fn} 活公式）': 'crosstab built a {rows}x{cols} grid on {sheet} with live {fn} formulas',
  'joinSheets 匹配了 {matched} 行，{missed} 行没有找到对应值': 'joinSheets matched {matched} row(s), {missed} without a lookup hit',
  '公式 {cell} 引用了 {sheet} 中被删除的行': 'formula {cell} references a deleted row in {sheet}',
  '公式 {cell} 引用了 {sheet} 中被删除的列': 'formula {cell} references a deleted column in {sheet}',
  // health-report.ts
  '公式健康报告': 'Formula health report',
  '生成时间：{time}': 'Generated: {time}',
  '文件：{path}': 'File: {path}',
  '公式数：{count}': 'Formulas: {count}',
  '异常数：{count}': 'Anomalies: {count}',
  '健康分：{score}': 'Health score: {score}',
  '单元格': 'Cell',
  '类型': 'Kind',
  '说明': 'Detail',
  '健康分 {score}：{formulas} 个公式，{anomalies} 个异常，报告已写入 {path} 的「{sheet}」表':
    'Health score {score}: {formulas} formulas, {anomalies} anomalies. The report was written to the "{sheet}" sheet of {path}.',

  // insight.ts
  '共 {sheets} 个工作表；{alerts} 个重点、{warns} 个提示。':
    '{sheets} worksheet(s): {alerts} alert(s), {warns} warning(s).',
  '{sheet}：{rows} 行数据，{columns} 列': '{sheet}: {rows} rows, {columns} columns',
  '，表头：{headers}': ', headers: {headers}',
  '，含 {count} 个公式': ', {count} formulas',
  '，有 {count} 处空值': ', {count} empty cells',
  '{sheet} 没有数据行，只有表头。': '{sheet} has no data rows, only a header.',
  '{label} 有 {count} 个空值（{percent}%）。': '{label} has {count} empty cells ({percent}%).',
  '{label} 值分布很集中，疑似存在大量重复值。':
    '{label} values are heavily concentrated — likely many duplicates.',
  '{label} 最大值 {max} 远高于均值 {mean}，疑似存在异常大值。':
    '{label} maximum {max} is far above the mean {mean} — likely an outlier.',
  '{label} 出现负数（最小值 {min}），请确认是否为退款/冲销。':
    '{label} contains negative values (minimum {min}); check whether these are refunds or reversals.',
  '{label} 存在首尾空格，建议 trimText。': '{label} has leading or trailing spaces; run trimText.',
  '{sheet} 含 {count} 个公式，可运行 excel_autofix 体检并修复。':
    '{sheet} contains {count} formulas; excel_autofix can check and repair them.',
  '有缺失值：用 excel_operate 的 fillMissing 补空值，或删除整空行。':
    'Missing values: fill them with excel_operate fillMissing, or drop the empty rows.',
  '疑似重复：用 dedupeRows 按关键列去重。': 'Likely duplicates: dedupe with dedupeRows on the key column.',
  '发现异常/负值：建议先核对源数据，再用条件格式或图表突出展示。':
    'Outliers or negatives: verify the source data first, then highlight them with conditional formatting or a chart.',
  '存在首尾空格：用 trimText 清理，再去做匹配/去重。':
    'Leading or trailing spaces: clean them with trimText before matching or deduping.',
  '表里含公式：可运行 excel_autofix 体检并修复。':
    'The workbook has formulas: excel_autofix can check and repair them.',
  '数据量较大：可用 excel_create_pivot / aggregateReport 做透视汇总，或 excel_create_chart 画图。':
    'Large dataset: summarise it with excel_create_pivot / aggregateReport, or chart it with excel_create_chart.',
  '未发现明显数据问题；可继续做报表（report）、透视或图表。':
    'No obvious data problems — you can move on to a report, a pivot table or a chart.',

  // insight.ts — one-click prompts for the Web tool card
  '补 {header} 空值': 'Fill {header} blanks',
  '把 {sheet} 的 {header} 空值填 0': 'Fill blanks in {header} of {sheet} with 0',
  '按 {header} 去重': 'Dedupe by {header}',
  '把 {sheet} 按“{header}”去重': 'Dedupe {sheet} by "{header}"',
  '清理 {header} 空格': 'Trim {header} spaces',
  '把 {sheet} 的 {header} 去掉首尾空格': 'Trim spaces in {header} of {sheet}',
  '标出 {header} 异常值': 'Highlight {header} outliers',
  '用条件格式把 {sheet} 的 {header} 异常值标出来': 'Highlight outliers in {header} of {sheet} with conditional formatting',
  '体检公式': 'Check formulas',
  '画趋势图': 'Chart the trend',
  '给表格画折线图看趋势': 'Draw a line chart to show the trend',
  '对比头部项': 'Compare top items',
  '用 crosstab 做二维对比，再把头部项标出来': 'Make a crosstab for a two-way comparison and highlight the top items',
  '做经营报表': 'Build a report',
  '用 report 给 {sheet} 做一份经营报表': 'Build a report for {sheet} with report',

  // menu.ts
  '未找到工作表。': 'No worksheet found.',

  // op/core.ts — requireSheet
  '找不到工作表「{name}」。这个文件里有：{sheets}':
    'No worksheet named "{name}" — this file has: {sheets}',
  '直接回复编号，或把示例话术发给我即可；做完不满意可以用 excel_undo 回滚。':
    'Reply with a number, or just send one of the example prompts. If you do not like the result, excel_undo rolls it back.',
  '补空值': 'Fill blanks',
  '空值填充：固定值 / 向上取最近值 / 向左取最近值。':
    'Fill blanks with a fixed value, from the cell above, or from the cell to the left.',
  '把 {sheet} 的{group}空值填 0': 'Fill the empty cells of {sheet} {group} with 0',
  '数据清洗': 'Clean data',
  '去重、补空值、删空行空列、去空格、大小写、分列。':
    'Dedupe, fill blanks, drop empty rows and columns, trim, change case, split columns.',
  '把 {sheet} 按“{group}”去重，名称去掉首尾空格':
    'Dedupe {sheet} by "{group}" and trim the names',
  '公式体检 + 自愈': 'Formula check + self-healing',
  '检查公式有没有被弄坏，不对的自动修复并复验。':
    'Check whether the formulas were broken, repair the wrong ones and re-validate.',
  '检查 {sheet} 的公式有没有错，不对的修掉': 'Check the formulas in {sheet} and fix the wrong ones',
  '一键经营报表': 'One-shot business report',
  '排序 + 分类汇总 + 动态透视 + 筛选 + 样式 + 冻结一步完成。':
    'Sort, subtotal, dynamic summary, filter, styling and freeze panes in one step.',
  '用 report 给 {sheet} 做经营报表：按“{group}”分组，“{metric}”合计':
    'Build a business report for {sheet} with report: group by "{group}", total "{metric}"',
  '动态透视汇总': 'Dynamic summary',
  '按分组字段生成实时 SUMIFS 联动汇总表。':
    'Generate a live SUMIFS summary table grouped by a column.',
  '按“{group}”汇总“{metric}”，输出到新表': 'Summarise "{metric}" by "{group}" into a new sheet',
  '原生透视表': 'Native pivot table',
  'Excel 原生数据透视表，可交互、可刷新。': 'A native Excel pivot table — interactive and refreshable.',
  '给 {sheet} 建透视表：行字段 {row}，值 {col} 求和': 'Build a pivot table for {sheet}: rows {row}, sum of {col}',
  '图表': 'Chart',
  '柱状图/折线图/饼图，可改标题、图例、坐标轴。':
    'Bar, line or pie charts; titles, legends and axes can be edited.',
  '给 {sheet} 生成柱状图：“{group}”为分类，“{metric}”为数值':
    'Chart {sheet}: "{group}" as categories, "{metric}" as values',
  '批量通知': 'Bulk notifications',
  '用占位符模板给每一行生成一条通知。': 'Generate one message per row from a placeholder template.',
  '用“通知模板”表给 {sheet} 每行生成一条发货通知':
    'Use the template sheet to generate one notice per row of {sheet}',
  '岗位模板': 'Role templates',
  '运营 / 产品 / 数分三种报表模板，按岗位一键套用。':
    'Operations / product / data-analysis report templates, applied in one step.',
  '我是运营，帮我把 {sheet} 做成运营报表': 'I work in operations — turn {sheet} into an operations report',

  // autofix.ts
  '体检：修复前 {before} 个异常，修复后 {after} 个。':
    'Health check: {before} anomalies before repair, {after} after.',
  '已修复 {count} 处：{ids}': 'Repaired {count}: {ids}',
  '未自动修复 {count} 处；可提供表格结构后启用 LLM 修复，或人工核对。':
    '{count} left unrepaired; supply the table structure to enable LLM repair, or check them by hand.',
  '未发现公式异常，无需修复。': 'No formula anomalies found — nothing to repair.',
  '输出文件：{path}': 'Output file: {path}',

  // doctor.ts
  'node {version}（要求 ^22.19 || >=24）': 'node {version} (requires ^22.19 || >=24)',
  '未发现 dsh profile，跳过宿主包隔离检查': 'No dsh profile found; skipping the host-package isolation check',
  '{dir}：宿主包未出现在 dependencies（符合隔离要求）':
    '{dir}: host packages are not in dependencies (isolation is intact)',
  '{dir}：宿主包被安装为 dependencies：{list}（会导致所有工具调用失败）':
    '{dir}: host packages are installed as dependencies: {list} (this breaks every tool call)',
  '临时工作簿读取+公式体检正常（公式 {formulas} 个，异常 {anomalies} 个）':
    'Temp workbook read + formula check OK ({formulas} formulas, {anomalies} anomalies)',
  '引擎冒烟失败：{error}': 'Engine smoke test failed: {error}',

  // operations.ts (messages only — labels written into the workbook stay as they are)
  '这个文件含有本插件无法保留的内容，编辑后会丢失：{features}。需要保留请先另存一份副本，或改用原生 Excel 操作。':
    'This file contains content this plugin cannot preserve, so editing it will drop: {features}. Keep a copy first if you need it, or make the change in Excel itself.',
  '保留原有内容时生成的表格未通过完整性校验，已放弃写入以免损坏文件：{problems}':
    'The file was not written: keeping the original content produced a package that failed its integrity check. Nothing was changed. Problems: {problems}',
  'freezeFormulas 转换 {frozen} 个公式，跳过 {skipped} 个无缓存结果的（先在 Excel 中打开计算后可再转）':
    'freezeFormulas converted {frozen} formulas and skipped {skipped} with no cached result (open the file in Excel to calculate, then convert)',
  'freezeFormulas 转换 {frozen} 个公式为缓存值':
    'freezeFormulas converted {frozen} formula(s) to their cached values',
  'copyRange valuesOnly：部分公式无缓存结果，已按公式复制':
    'copyRange valuesOnly: some formulas had no cached result and were copied as formulas',

  // index.ts — slash commands (the tool descriptions and the system-prompt
  // section are model-facing and stay as they are)
  '就地修改本地 Excel 文件的一个单元格（自动备份 .bak + 审计日志 + 公式体检）':
    'Edit one cell of a local .xlsx in place (auto .bak backup + audit log + formula check)',
  '需要 {"path","cell","value"}': 'requires {"path","cell","value"}',
  '已就地保存 {cell} = {value}（备份 {backup}，公式异常 {anomalies}）':
    'Saved {cell} = {value} in place (backup {backup}, {anomalies} formula anomalies)',
  '回滚本地 Excel 文件最近一次就地修改': 'Roll back the most recent in-place edit of a local .xlsx',
  '需要 {"path"}': 'requires {"path"}',
  '安装自检：检查宿主包隔离、Node 版本与 Excel 引擎冒烟':
    'Install self-check: host-package isolation, Node version and an Excel engine smoke test',
  '可选：{"profile":"D:\\\\profile-dir"}': 'optional: {"profile":"D:\\\\profile-dir"}',

  // live-edit.ts
  '没有可回滚的编辑记录': 'No edit record to roll back',
  '已按编辑前的完整快照恢复（{count} 处改动，含格式与结构）':
    'Restored from the pre-edit snapshot ({count} change(s), including formatting and structure)',
  '没有编辑前的快照，只能按审计日志还原 {count} 处单元格内容（格式与结构不在日志里）':
    'No pre-edit snapshot was available, so only {count} cell value(s) were restored from the audit log — formatting and structure are not in that log',
  '已按编辑前的完整快照恢复：单元格内容、公式、格式、合并、行列结构与透视表一并还原。':
    'Restored from the pre-edit snapshot: cell content, formulas, formatting, merges, row/column structure and pivot tables all came back.',
  '没有找到编辑前的快照（该次编辑是写出新文件而非覆盖），只能按审计日志还原单元格内容；格式与行列结构不在日志里，无法撤销。':
    'No pre-edit snapshot exists (that edit wrote a new file rather than overwriting one), so only cell content could be restored from the audit log. Formatting and row/column structure are not in the log and cannot be undone.',
  '已回滚 {count} 处修改': 'Rolled back {count} change(s)',

  // llm-benchmark.ts
  '{op}.{key}：期望 {expected}，实际 {actual}': '{op}.{key}: expected {expected}, got {actual}',

  // preview.ts
  '表 {sheet}：展示 {rows} 行 × {cols} 列': 'Sheet {sheet}: {rows} rows × {cols} columns',
  '（范围 {range}）': ' (range {range})',
  '，HTML 预览：{path}': ', HTML preview: {path}',
  '{sheet} 预览': '{sheet} preview',

  // verifier.ts — one label per declared condition, so a failure names exactly
  // which of a conjunction's conditions did not hold
  '确定性断言全部通过（{passed}/{total}）': 'All deterministic assertions passed ({passed}/{total})',
  '没有可执行的确定性断言': 'No deterministic assertions to run',
  '确定性断言未全部通过（{passed}/{total}）：{failures}':
    'Deterministic assertions failed ({passed}/{total}): {failures}',
  '值 期望 {expected} 实际 {actual}': 'value: expected {expected}, got {actual}',
  '前缀 期望 {expected} 实际 {actual}': 'prefix: expected {expected}, got {actual}',
  '填充色 期望 {value}': 'fill: expected {value}',
  '加粗 期望 {value}': 'bold: expected {value}',
  '数字格式 期望 {value}': 'number format: expected {value}',
  '自动换行 期望 {value}': 'wrap text: expected {value}',
  '水平对齐 期望 {value}': 'horizontal align: expected {value}',
  '{id} 已满足全部 {count} 项要求': '{id} satisfies all {count} condition(s)',
  '{id} 未满足：{checks}': '{id} not satisfied: {checks}',
  '缺失': 'missing',

  // semantic.ts (the role-name heuristics in this module are patterns, not messages)
  '未识别': 'unrecognised',
  '无': 'none',
  '{sheet}：粒度={grain}': '{sheet}: grain={grain}',
  '时间={list}': 'time={list}',
  '维度={list}': 'dimension={list}',
  '指标={list}': 'measure={list}',
  '标识={list}': 'id={list}',
  '派生={list}': 'derived={list}',
  '可关联：{keys}': 'joinable: {keys}',
  '未发现跨表关联键': 'no cross-sheet join keys found',

  // menu.ts (fallback label when a column has no header)
  '{column} 列': 'column {column}',

  // agent.ts
  '{count} 个公式异常': '{count} formula anomalies',
  '计划无效：{message}。请修正后重新规划。': 'Invalid plan: {message}. Fix it and plan again.',
  '计划无效：{message}。你提交的计划：{plan}。请修正后重新规划。':
    'Invalid plan: {message}. The plan you submitted: {plan}. Fix it and plan again.',
  '（读取不到）': '(unreadable)',
  '{message}（第 {round} 轮计划：{ops}）': '{message} (round {round} plan: {ops})',
  '执行出错：{message}。请修正计划后重新规划。': 'Execution failed: {message}. Fix the plan and plan again.',
  '公式无异常': 'no formula anomalies',
  '仍有 {count} 个公式异常': 'still {count} formula anomalies',
  '{anomalies}；文件{changed}实质变化': '{anomalies}; the file {changed} change substantially',
  '有': 'did',
  '没有': 'did not',
  '{reason}（确定性校验：{note}）': '{reason} (deterministic check: {note})',
  '{reason}（规划器断言未过 {passed}/{total}：{failures}）':
    '{reason} (planner assertions failed {passed}/{total}: {failures})',
  '{sheet}：{rows} 行 × {columns} 列': '{sheet}: {rows} rows × {columns} columns',
  '，表头 {headers}': ', headers {headers}',

  // plan-schema.ts — salvage notes
  '{op} 的 {field} 已归一为 {value}': '{op}: {field} normalised to {value}',
  '{op} 的 {key} 已按表头「{header}」解析为列 {letter}':
    '{op}: {key} resolved header 「{header}」 to column {letter}',
  '{op} 的 {field}[].column 已按表头「{header}」解析为列 {letter}':
    '{op}: {field}[].column resolved header 「{header}」 to column {letter}',
  'crosstab 的 metric.column 已按表头「{header}」解析为列 {letter}':
    'crosstab: metric.column resolved header 「{header}」 to column {letter}',
  '断言不是数组，已丢弃': 'assertions is not an array; dropped',
  '断言[{index}] 不是对象，已丢弃': 'assertion[{index}] is not an object; dropped',
  '断言[{index}] 缺少 id，已丢弃': 'assertion[{index}] has no id; dropped',
  '断言[{index}] 的 id 已补工作表前缀': 'assertion[{index}] id was given a sheet prefix',
  '断言[{index}] 的 expect 类型不支持，已忽略该字段':
    'assertion[{index}] expect has an unsupported type; field ignored',
  '断言[{index}] 的 startsWith 必须是非空字符串，已忽略':
    'assertion[{index}] startsWith must be a non-empty string; ignored',
  '断言[{index}] 没有可检查字段，已丢弃': 'assertion[{index}] has nothing to check; dropped',
  '{op} 的 {key} 已补工作表前缀': '{op} {key} was given a sheet prefix',
  '{op} 已补默认工作表': '{op} was given the default sheet',
  '{op} 的 sheet 已匹配为 {matched}': '{op} sheet was matched to {matched}',
  '{op} 的 name 已匹配为 {matched}': '{op} name was matched to {matched}',
  'renameSheet 的 oldName 已匹配为 {matched}': 'renameSheet oldName was matched to {matched}',
  '{op} 的 {key} 已转为字符串': '{op} {key} was coerced to a string',
  '{op} 的 {field}[{index}].column 已转为字符串': '{op} {field}[{index}].column was coerced to a string',
  'freezePanes 已从 range {range} 推导 row/column': 'freezePanes derived row/column from range {range}',
  'crosstab 的 metricColumn/metricFunction 已合并为 metric 对象':
    'crosstab metricColumn/metricFunction were merged into a metric object',
  'crosstab 的 metric.function 已补默认 sum': 'crosstab metric.function defaulted to sum',
  'crosstab 的 metric.column 已转为字符串': 'crosstab metric.column was coerced to a string',
  'style 的 horizontal 已改名为 hAlign': 'style horizontal was renamed to hAlign',
  'style 的 vertical 已改名为 vAlign': 'style vertical was renamed to vAlign',
  '{op} 的 {from} 已改名为 {to}': '{op} {from} was renamed to {to}',
  'groupColumns 的 column 已用作分组范围的两端': 'groupColumns used its single column for both ends of the span',
  '{op} 的 target 已扩展为 {target}': '{op} target was expanded to {target}',
  '{op} 的 {field} 已包装为数组': '{op} {field} was wrapped in an array',
  'fillMissing 已补 mode=value': 'fillMissing defaulted to mode=value',
  'fillMissing 的 fillValue 已改为 value': 'fillMissing fillValue was renamed to value',
  'filterToRange 的 target 已补 !A1': 'filterToRange target was given !A1',

  // plan-schema.ts — validation failures (kind is carried by PlanSchemaError)
  '第 {step} 步没有 operations 数组': 'step {step} has no operations array',
  '第 {step} 步第 {op} 个操作缺少 op 字段': 'step {step} operation {op} has no op field',
  '{op} 的 {field}[{index}] 必须是对象': '{op} {field}[{index}] must be an object',
  '{op} 的 {field}[{index}].column 缺失': '{op} {field}[{index}].column is missing',
  'crosstab 的 metric.function 不支持：{value}': 'crosstab metric.function is not supported: {value}',
  '{op} 缺少必填数字 {key}': '{op} is missing the required number {key}',
  '{op} 的 {key} 必须是数字': '{op} {key} must be a number',
  '{op} 缺少必填数组 {field}': '{op} is missing the required array {field}',
  '{op} 缺少必填字段 {field}': '{op} is missing the required field {field}',

  // failure-taxonomy.ts
  '规划器/计划结构错误：{message}': 'Planner / plan-structure error: {message}',
  '服务端不可用（不是规划器的问题）：{message}': 'Provider unavailable (not a planner failure): {message}',
  '参数错误：{message}': 'Argument error: {message}',
  '执行异常：{message}': 'Execution error: {message}',
  '验证器判定目标已达成，但断言只过 {passed}/{total}，完整性异常 {integrity}':
    'The verifier claimed success, but only {passed}/{total} checks passed and integrity found {integrity} anomalies',
  '{rounds} 轮重规划后仍未达成目标，第一轮失败后没有纠正':
    'Still not achieved after {rounds} replanning rounds; the first failure was never corrected',
  '没有执行任何操作': 'No operation was executed',
  '期望操作都已执行且参数一致，但断言未过，可能是列/表/指标语义理解偏差':
    'The expected operations ran with matching arguments but the checks failed — likely a column/table/measure misunderstanding',
  '缺少 {missing}，改用通用操作 {unexpected}': 'Missing {missing}; fell back to generic operations {unexpected}',
  '缺关键步骤：{missing}': 'Missing key steps: {missing}',
  '期望操作 {expected}，实际执行 {actual}': 'Expected {expected}, actually executed {actual}',

  // explain.ts — function descriptions, translated at lookup time
  '求和': 'sum',
  '求平均': 'average',
  '计数（只数数字）': 'count (numbers only)',
  '计数（非空）': 'count (non-empty)',
  '取最大值': 'maximum',
  '取最小值': 'minimum',
  '取中位数': 'median',
  '求乘积': 'product',
  '按条件求和': 'sum with one condition',
  '按多个条件求和': 'sum with multiple conditions',
  '按条件计数': 'count with one condition',
  '按多个条件计数': 'count with multiple conditions',
  '按条件求平均': 'average with one condition',
  '按多个条件求平均': 'average with multiple conditions',
  '分类汇总': 'subtotal',
  '纵向查找（按首列找并返回指定列）': 'vertical lookup (match the first column, return another column)',
  '查找并返回匹配值': 'lookup and return the matching value',
  '按行列位置取值': 'value at a row/column position',
  '查找目标所在位置': 'position of a value',
  '条件判断，成立返回一个值、否则返回另一个值': 'conditional: one value when true, another when false',
  '出错时返回替代值': 'fallback value when the expression errors',
  '查不到时返回替代值': 'fallback value when a lookup finds nothing',
  '返回当天日期': "today's date",
  '返回当前日期时间': 'current date and time',
  '取年份': 'year',
  '取月份': 'month',
  '取日': 'day of month',
  '按年月日拼日期': 'build a date from year/month/day',
  '计算两个日期的间隔': 'interval between two dates',
  '返回某月最后一天': 'last day of a month',
  '按格式转文本': 'format a value as text',
  '四舍五入': 'round',
  '向上取整': 'round up',
  '向下取整': 'round down',
  '取整': 'integer part',
  '取余数': 'remainder',
  '取绝对值': 'absolute value',
  '去掉多余空格': 'strip extra spaces',
  '计算字符数': 'character count',
  '取左侧若干个字符': 'leftmost characters',
  '取右侧若干个字符': 'rightmost characters',
  '从中间取字符': 'characters from the middle',
  '拼接文本': 'concatenate text',
  '替换文本': 'replace text',
  '使用了函数：{list}': 'Functions used: {list}',
  '引用区域：{list}': 'Referenced ranges: {list}',
  '涉及跨表引用：{list}': 'Cross-sheet references: {list}',
  '包含算术运算（加/减/乘/除/乘方）': 'Contains arithmetic (+ − × ÷ power)',
  '包含比较判断': 'Contains a comparison',
  '这是一个 {functions} 公式：{descriptions}。': 'This is a {functions} formula: {descriptions}.',
  '{name}（{description}）': '{name} ({description})',
  '这是一个引用其他单元格/区域参与计算或比较的公式。':
    'This formula references other cells or ranges in a calculation or comparison.',
  '这是一个常量或简单表达式。': 'This is a constant or a simple expression.',

  // find.ts
  '查找关键词不能为空': 'The search query cannot be empty',
  '查找正则无效：{message}': 'Invalid search pattern: {message}',
}

let language: Language = 'zh'

/** Set the language for user-facing messages. Called once from the plugin config. */
export function setLanguage(next: Language): void {
  language = next
}

export function getLanguage(): Language {
  return language
}

/**
 * Translate a user-facing message, substituting `{name}` placeholders. Falls
 * back to the Chinese source when no translation is registered, so a missing
 * entry shows the original wording rather than a key.
 */
export function t(zh: string, params?: Record<string, string | number | boolean>): string {
  const template = language === 'en' ? (EN[zh] ?? zh) : zh
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match)
}

/** True when an English translation is registered for this source text. */
export function hasTranslation(zh: string): boolean {
  return zh in EN
}

/**
 * The list separator itself, for callers that join an array directly. The
 * separator is language-specific — Chinese uses the enumeration comma `、` and
 * the full-width semicolon `；`, English the plain comma and semicolon — so
 * hard-coding either one leaves English sentences punctuated like Chinese
 * (`A、B、C`).
 */
export function listSeparator(style: 'comma' | 'semicolon' = 'comma'): string {
  if (language === 'en') return style === 'semicolon' ? '; ' : ', '
  return style === 'semicolon' ? '；' : '、'
}

/** Join a list for display with the language's own separator. */
export function listJoin(items: readonly string[], style: 'comma' | 'semicolon' = 'comma'): string {
  return items.join(listSeparator(style))
}

/** Source strings that have no English translation yet, for the coverage test. */
export function untranslated(keys: readonly string[]): string[] {
  return keys.filter((key) => !(key in EN))
}
