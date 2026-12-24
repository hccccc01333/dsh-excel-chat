<p align="center"><img src=".github/readme/hero.svg" alt="dsh-excel-chat: Edit. Check. Show the diff." width="100%"></p>

# dsh-excel-chat · Excel 操作与公式核验

在 DeepSeek Harness 里用自然语言改 Excel。改完会检查公式有没有受损，还能看单元格差异和审计记录，不用等到打开工作簿才发现问题。

**TL;DR：** 在 DeepSeek Harness 里用自然语言改 Excel，每次编辑自动核验公式，并留下可回滚的审计记录与单元格级差异。

**[先跑一次示例（不需要装 dsh）](#readme-try-demo)** · [安装插件](#readme-install-plugin) · [English](README.en.md)

[![npm version](https://img.shields.io/npm/v/dsh-excel-chat?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/dsh-excel-chat)
[![GitHub release](https://img.shields.io/github/v/release/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/releases)
[![tests](https://img.shields.io/github/actions/workflow/status/hccccc01333/dsh-excel-chat/test.yml?branch=master&label=tests&style=flat-square&logo=githubactions&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/actions/workflows/test.yml?query=branch%3Amaster)
[![license](https://img.shields.io/github/license/hccccc01333/dsh-excel-chat?style=flat-square&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![dsh.so 风险评级与安装验证](https://www.dsh.so/badge/dsh-excel-chat.svg)](https://www.dsh.so/artifact/dsh-excel-chat/)

[![DSH compatibility](https://img.shields.io/badge/DSH-%3E%3D0.1.0--rc.5%20%3C0.4.0--0-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
[![Node.js >= 24.9](https://img.shields.io/badge/Node.js-%3E%3D24.9-339933?style=flat-square&logo=nodedotjs&logoColor=white)](package.json)
[![core platform: macOS | Linux | Windows](https://img.shields.io/badge/core%20platform-macOS%20%7C%20Linux%20%7C%20Windows-2F6BFF?style=flat-square)](#5-分钟上手)

[![GitHub stars](https://img.shields.io/github/stars/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white&label=stars)](https://github.com/hccccc01333/dsh-excel-chat)
[![GitHub forks](https://img.shields.io/github/forks/hccccc01333/dsh-excel-chat?style=flat-square&logo=github&logoColor=white&label=forks)](https://github.com/hccccc01333/dsh-excel-chat/forks)
[![issues welcome](https://img.shields.io/badge/issues-welcome-2ea44f?style=flat-square&logo=github&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2ea44f?style=flat-square&logo=git&logoColor=white)](https://github.com/hccccc01333/dsh-excel-chat/pulls)

<sub>[dsh.so](https://www.dsh.so/artifact/dsh-excel-chat/) 提供针对发布版本的静态扫描与安装验证。</sub>

<img src="assets/before-after.png" alt="示例工作簿的公式异常检出与修复前后对照" width="820">

上图展示的是示例工作簿，不是现场客户数据。示例需要 Node ≥ 24.9；图表、原生透视表和 PDF 导出另需 Windows 和本机 Excel。

---

## 为什么用它

大多数“让 AI 改表格”的方案到**执行**就结束了——它把公式写下去，然后告诉你“已完成”。
这个项目在**执行之后**还有两步，那两步才是它存在的理由：

1. 🛡️ **它验证自己有没有改坏。** 每次操作后自动体检：列内公式模式是否偏移、有没有
   hardcode、引用是否失效、有没有循环引用。**改坏了它会说，而不是等你打开 Excel 才发现。**
2. 🔎 **它给出改前改后的证据。** 单元格级 diff、可回滚的审计日志、写进文件本身的健康报告。

🧩 第三件不太显眼但同样重要：**核心能力不依赖 Excel**。公式校验与修复、读写单元格、
样式、汇总、关联、透视表（写 XML）都是纯 JavaScript 实现的，**macOS 和 Linux 上一样能跑**；
只有需要真正调用 Excel 的功能（图表、原生透视表、PDF 导出）才要求 Windows。

## 最近更新

**v0.47.2**（2026-12-23）· [完整更新日志](CHANGELOG.md) · [Releases](https://github.com/hccccc01333/dsh-excel-chat/releases)
## 目录

- [为什么用它](#为什么用它) · [最近更新](#最近更新)
- [界面预览](#界面预览工具结果卡片) · [架构](#架构) · [5 分钟上手](#5-分钟上手)
- [工具](#工具)（[先看懂文件](#先看懂文件) · [动手改文件](#动手改文件) · [公式体检与修复](#公式体检与修复这个项目的核心) · [对比与图表](#对比与图表)）
- [评测与可靠性](#评测与可靠性) · [已知限制](#已知限制) · [相关链接](#相关链接)
- [Star History](#star-history) · [贡献与反馈](#贡献与反馈) · [许可证](#许可证)

![dsh-excel-chat 能力一览](assets/feature-grid.png)

需要 **Node ≥ 24.9**（直接执行 TypeScript 依赖 Node 内置类型擦除；低于此版本测试无法运行）。
想先看它跑起来？克隆仓库后 `npm run demo` 会在示例文件上走完
**改表 → 体检 → 修复 → 复验 → 输出**，打印引擎的真实输出 —— 不需要模型，也不需要先装 dsh。
完整输出与上手步骤见 [5 分钟上手](#5-分钟上手)。

<sub>以前这里放的是 2026-08-15 录的演示（约 v0.23），界面和操作目录都已经变了，留着会误导。
现在随版本一起更新的是 `npm run demo`，并且有测试钉住它的输出
（少了一个阶段、或者修复失效了，测试会红）。一版新的界面录屏欢迎贡献。</sub>

## 界面预览（工具结果卡片）

| 🧭 能力菜单：给文件就给你选项 | 💡 数据洞察：自动发现数据问题 |
| --- | --- |
| ![excel_menu 能力菜单](assets/feature-menu.png) | ![excel_insight 数据洞察](assets/feature-insight.png) |

| 📊 表格预览：对话内真网格 | 🩺 公式体检 + 自动修复：差异一目了然 |
| --- | --- |
| ![excel_preview 表格预览](assets/feature-preview.png) | ![excel_autofix 自动修复](assets/feature-autofix.png) |

下面这张是**为什么敢让它动手**：同一列公式，一行被静默弄坏，它指出来并修好——
图中的异常位置、修复前后公式、健康分都是引擎真实输出。

[打开首屏的公式修复对照原图](assets/before-after.png)

四张预览按工具实际返回的 JSON 结构渲染，展示新版在消息流工具行内的卡片效果：
能力菜单、问题清单、可编辑表格、修复前后差异；颜色跟随 DeepSeek Harness 的亮/暗主题。
`node scripts/toolview-preview.mjs --render` 可重新生成，数据取自仓库样例。

## 架构

```mermaid
flowchart LR
  U[用户自然语言] --> H[DeepSeek Harness]
  H --> P["excel_profile / excel_read · 结构速览 / 分页读取"]
  P --> M["excel_menu / excel_insight · 能力菜单 / 数据洞察"]
  M --> O["excel_operate / excel_task · 操作 DSL / 多步编排 / Goal 闭环"]
  O --> V["excel_validate_formulas · 公式体检"]
  V -->|异常| R["excel_autofix / excel_repair_formulas · 确定性修复 + LLM 修复"]
  V -->|干净| OUT[输出 workbook]
  R --> V2[复验]
  V2 --> OUT
  OUT --> X["excel_explain_formula / excel_diff_workbook / excel_undo · 解释 / 对比 / 可回滚"]
```

核心闭环：**理解 → 操作 → 验证 → 修复 → 复验 → 输出**；`excel_task` 的 goal 模式
把这条闭环升级为 **Plan → Act → Observe → Verify → Replan** 的 Agent 循环。

## 5 分钟上手

<a id="readme-try-demo"></a>

### 第一步：先看它做什么（不用装 dsh）

```sh
git clone https://github.com/hccccc01333/dsh-excel-chat && cd dsh-excel-chat
npm install && npm run demo
```

`npm run demo` 在示例文件的副本上跑一遍完整闭环，打印的是**引擎的真实输出**（下面是节选）：

```text
① 改表   「按区域汇总金额，输出到新表」
         销售台账-汇总：A1「区域」 B1「金额 合计」/ 华东 / 华北 / 华南 / 总计
② 体检   编辑后自动体检：87 个单元格，14 条公式 —— 检出 1 处异常
         · 销售台账!G9  [reference-offset]
③ 修复   销售台账!G9   =E9*F8  →  =E9*F9
④ 复验   异常 0 —— 公式列重新一致
⑤ 输出   repaired.xlsx + 审计日志（改前改后都在，可回滚）
```

注意第 ② 步：那处错误**表里本来就有** —— 你只让它汇总，它顺手查了出来。
`examples/sales-ledger.xlsx` 就是仓库里那一份，**没有任何真实业务数据**——
10 条编造的订单、3 个编造的区域。演示跑在临时副本上，仓库里的文件不会被改动。

<a id="readme-install-plugin"></a>

### 第二步：接上对话

前提：已安装 DeepSeek Harness（`dsh` CLI 或桌面端）。

```sh
dsh plugin --profile demo add dsh-excel-chat      # 从 npm 安装
# 或从 GitHub 安装：
# dsh plugin --profile demo add github:hccccc01333/dsh-excel-chat
# 或本地 bundle 目录：
# dsh plugin --profile demo add ./bundle
dsh web --profile demo                             # 打开对话界面
```

<sub>**想让我们知道有人在用？** 官方命令不上报任何东西，所以我们看不见使用者 ——
这个插件至今的[公开安装计数](https://deepseek1024.com/plugins/hccccc01333/dsh-excel-chat)是 0。
换成社区市场的可追踪 CLI 即可（命令与官方**完全等价**，只是额外上报一条**匿名**安装结果，
一个本地生成的安装 ID，不是账号、也不是人）：</sub>

> `npx dsh1024 plugin --profile demo add dsh-excel-chat`

<sub>它是第三方工具（MIT，[源码](https://github.com/imsai-sh/awesome-deepseek-harness-plugins)），
不是本项目的依赖。不想用就忽略这段，官方命令一直有效。</sub>

装完先自检一次，确认宿主包隔离和引擎都正常：

```sh
dsh-excel-chat-doctor                              # npm 全局/npx 可用时
# 或 profile 内直接跑：
# ~/.dsh/profiles/demo/node_modules/.bin/dsh-excel-chat-doctor
```

把 `examples/sales-ledger.xlsx` 拖进对话，照着说三句，就能走完
**理解 → 操作 → 验证 → 修复 → 复验 → 输出**：

1. 「看一下这份台账有没有问题」——它会指出金额列里那一格公式的问题
2. 「修掉它」——修复后复验（这一步的判定是确定性的，不靠模型自我感觉）
3. 「按区域汇总金额，输出到新表」——生成汇总表，表头加粗、冻结首行

也可以换成别的说法，或者换成你自己的文件：

- “帮我把 report.xlsx 做成报表：D 列毛利、E 列合计、表头加粗、冻结首行、加筛选”
- “检查 sales.xlsx 的 D 列公式有没有错，不对的修掉”
- “按区域生成透视表，金额合计，再生成柱状图”

**另一个示例：公式对了，口径呢**。`examples/cpa-comparison.xlsx` 只有两行编造的
广告数据，D 列是每次转化成本 `=B2/C2`、`=B3/C3`。下方横排两个汇总公式
`=AVERAGE(D2:D3)` 和 `=SUM(B2:B3)/SUM(C2:C3)`，初始都得到 15，但只有第二个
回答了「整个账户平均获得一次转化花了多少钱」：

1. 把 `C3` 从 40 改成 10：简单平均变成 30，账户整体是 1200 ÷ 50 = 24；
2. 再把 `C3` 改成 0：`D3` 可写成 `=IF(C3=0,"",B3/C3)` 留空，但 `B3` 的 400
   仍计入账户总花费，账户整体是 1200 ÷ 40 = 30。

公式体检只核对引用结构是否一致，判断不了该用哪种口径；这个例子演示的是
改一个输入、亲手验证业务含义。重新生成：`npm run example:cpa`。

**平台说明**：公式校验/修复、读写单元格、样式、汇总、合并、邮件合并等功能跨平台；
图表创建/改参、原生透视表、图表 PNG 导出、PDF 导出需要 Windows + 本机安装 Excel。

**锁定版本**：`dsh plugin --profile demo add dsh-excel-chat@0.47.2`（不写版本默认 latest）。

**切换输出语言**（默认中文）：在 profile 的 `cordis.patch.yml` 里加一条覆盖——
`- id: vera` / `config:` / `language: en`。注意**只翻译给人看的消息**，工作簿里的数据
（汇总标签、生成的表名）不翻译，因为代码依赖它们。详见 [docs/usage.md](docs/usage.md)。

完整使用指南见 [docs/usage.md](docs/usage.md)，岗位用法（运营/产品/数分）见
[docs/roles.md](docs/roles.md)。

## 工具

按**你想做什么**分组，不是按代码模块。

### 先看懂文件

| 工具 | 作用 |
|---|---|
| `excel_profile` | 大表速览：识别表头、每列类型/缺失/唯一值/数值区间/高频值/样例，给出建议读取范围；配合 `excel_read` 的 `maxRows` 分页，避免整表灌入对话爆 token |
| `excel_semantic_profile` | 语义画像：把每列分类为 时间/维度/指标/标识，识别数据粒度、派生指标（公式）和跨表关联键；分析类任务先跑它，agent 不再猜“地区是不是 B 列” |
| `excel_read` | 精确读取：值/公式/类型/数字格式/字体/填充/对齐/合并/数据有效性，编辑前看清单元格状态 |
| `excel_preview` | 表格预览：把指定表/区域渲染成 Markdown 表格（对话内直接看到）+ HTML 预览文件，回答“看看这个表长什么样” |
| `excel_menu` | 不会描述也没关系：给文件就能拿到菜单——一句话总结表里有什么，再列出清洗/补空值/报表/透视/图表/体检/通知/岗位模板等可选方案，每个带示例话术，直接选就行 |
| `excel_insight` | 数据洞察：一句话摘要 + 缺失/重复/异常值/负值/空格/公式等启发式体检 + **分析结论（指标按周期的趋势、指标是否集中在少数类别）** + 下一步建议，回答“这表有什么问题”“这表有什么趋势”“帮我总结一下” |
| `excel_find` | 全工作簿查找：按文本/整格/正则搜索所有工作表（或指定表），区分大小写，可只搜值或只搜公式；返回带表名的单元格地址和命中片段，不用整表读进对话 |

### 动手改文件

| 工具 | 作用 |
|---|---|
| `excel_operate` | 精细化 Excel 操作，**82 种**（写值、增删行列、排序、报表模板、透视、关联、区间查找、派生列、条件格式、图表、嵌入图片等绝大多数格式与结构操作）——完整清单见下方折叠块 |
| `excel_task` | 两种模式：`steps` 多步编排（每步自动体检公式、坏了自动修）；`goal` Agent 闭环（LLM 规划步骤 → 执行 → 验证 → 未达成自动重规划，最多 maxRounds 轮） |
| `excel_undo` | 按 `excel_operate` 自动生成的 `.patch.json` 审计日志回滚编辑 |

<details>
<summary><b><code>excel_operate</code> 的 82 种操作（点开）</b></summary>

写值、填充/序列、行列增删、复制/移动/转置/仅粘贴值、格式刷（copyStyle）、公式转值（freezeFormulas）、唯一值提取（uniqueValues）、排名列（rankColumn）、排序（多键 / 按填充色或字体色 / 自定义序列）、`report` 一键报表模板（排序+汇总+动态透视+筛选+样式+冻结+格式）、分类汇总、动态透视报表、二维交叉透视表（crosstab）、两表精确关联回填（joinSheets，无公式 VLOOKUP）、高级筛选、样式（字号/字体/边框/删除线/旋转/缩进）、数据有效性（可 `remove` 删除、`INDIRECT` 动态下拉）、条件格式（数据条/色阶/图标集）、自动筛选（可带条件：大于/小于/等于/包含等，结果写进 xlsx）、结构化表格、页面设置、页眉页脚（headerFooter）、打印分页符（rowPageBreaks）、打印标题行/列（printTitles）、命名区域、冻结/取消冻结窗格、缩放（setZoom）、网格线开关（showGridLines）、显示公式视图（showFormulas）、隐藏行列（hideRows/hideColumns）、行列分组折叠（groupRows/groupColumns）、自适应列宽（autoFitColumnWidths）、超链接（站内跳转与外部 URL）、单元格批注（addComment）、每行趋势迷你图（addSparklines）、嵌入图片（insertImage，png/jpeg/gif，可指定像素尺寸，纯 XML 层实现、跨平台不依赖 Excel）、建图表（addChart，column/bar/line/pie，支持多系列/图例/坐标轴标题，直接写进 xlsx，跨平台）、建原生透视表（pivot，含 pivotCache，支持行列交叉表、筛选与多度量，跨平台）、单元格保护（setCellProtection，锁定/解锁或隐藏公式，配合 protectSheet）、导入/导出 CSV（importCsv/exportCsv，导出默认加公式注入防护）、查找替换（整格匹配/正则/限定区域）、工作表保护（细化权限）、邮件合并、工作表管理（增删改名复制隐藏标签色/重排 moveSheet）、文档属性与打开时重算（setWorkbookProperties）、合并、取消全部合并（unmergeAll）、数据清洗（去重/填充缺失/删空行空列/去空格/大小写转换/全角半角标准化（`normalizeText` 加 `toNumber:true` 可把粘贴的金额文本转成真数字，支持千分位、货币符号、会计负数和百分比）/分列（分隔符或固定宽度）/区域清除 clearRange）、整行条件高亮（highlightRows）、两表模糊匹配（fuzzyMatch）。

**每次操作后自动复验公式并写审计日志**，所以改坏了能查出来、也能回滚。

</details>

### 公式体检与修复（这个项目的核心）

| 工具 | 作用 |
|---|---|
| `excel_validate_formulas` | 静默公式错误检测：列 pattern 偏移、结构不匹配、hardcode、空行、循环引用、`#REF!`/`#DIV/0!` 等错误值 |
| `excel_autofix` | 一键自愈闭环：体检 → 确定性修复（可选 LLM）→ 复检 → 人话汇报，输出修复副本（自动附带隐藏健康报告表，可 `healthReport:false` 关闭） |
| `excel_repair_formulas` | 确定性修复 + 可选 LLM 修复（`useLlm` / `autoTable` / `oraclePath` / `outPath`），输出修复副本并复验 |
| `excel_health_report` | 把公式体检报告写进工作簿本身：隐藏「_dsh_体检报告」表，含健康分、异常清单、生成时间，报告跟着文件走 |
| `excel_find_errors` | 列出所有**错误值**单元格（`#DIV/0!` / `#N/A` / `#NAME?` / `#NULL!` / `#NUM!` / `#REF!` / `#VALUE!` / `#GETTING_DATA`），附上产生它的公式与按错误码的计数。能区分「真错误值」和「内容恰好长成这样的文本」，避免误报 |
| `excel_explain_formula` | 公式白话解释：解析函数（SUMIFS/VLOOKUP/IF/日期/文本/统计）、引用区域、跨表引用，回答“这个公式是什么意思” |
| `excel_compile_formula` | Formula IR（binary / ratio / aggregate / function：VLOOKUP、IF、XLOOKUP、统计、日期等）→ 确定性 Excel 公式 |
| `excel_trace` | 追踪单元格的公式依赖链路：引用（它读了谁）/ 从属（谁读了它），可指定层数。Excel 的追踪箭头是界面状态、不写进文件，所以这里以数据形式给出链路，每格附带当前值与深度，并报告循环引用 |

### 对比与图表

| 工具 | 作用 |
|---|---|
| `excel_diff_workbook` | 两个 workbook 的单元格级 diff |
| `excel_validate_charts` | 图表结构校验：类型、系列、缺失单元格、二维范围、日期排序 |
| `excel_validate_charts_visual` | Excel 导出 PNG + 视觉 LLM 评审 |
| `excel_create_chart` / `excel_modify_chart` | 用本地 Excel 创建图表、修改类型/标题/图例/坐标轴（Windows） |
| `excel_export_charts` | 用本地 Excel 把图表导出为 PNG（Windows） |
| `excel_create_pivot` | 原生数据透视表（pivotCache + pivotTable）：多行字段、列字段、报表筛选器 + 值字段，Excel 生成、可刷新（Windows） |
| `excel_export_pdf` | 用本机 Excel COM 把工作簿或单个工作表导出为 PDF（Windows，只读打开不动源文件） |

## 评测与可靠性

能力深度与可靠性进展：自建评测语料 ExcelBench lite 现为 146 个职场任务，覆盖 82 种操作里的 75 种；
**当前语料已实测：`hy4-flash-free` 87.0% 任务成功率、Replan 失败 4 次**（3 轮、OpenCode Go 端点）。
旧 144 题语料上的 `step-5-preview-free` 88.9%、早期 100 题语料上的
86%（glm-5.3-flash）与 52%（DeepSeek 基线）使用了不同模型/题面，**不可直接比较**，仅作历史记录。
**逐次跑分的公开结果表见 [docs/benchmark-results.md](docs/benchmark-results.md)**
（由原始输出生成，你可以自己跑一行加进去）；指标与失败归因见 [docs/benchmark.md](docs/benchmark.md)；右侧可编辑 Excel
面板的设计与实测见 [docs/web-panel.md](docs/web-panel.md)。

## 一个例子：它怎么发现问题

同一列里其他行都是 `=B[行]-C[行]`，而 `D4` 写成了 `=B4-C3`（引用偏了一行）——
`excel_validate_formulas` 会把它报成 `reference-offset` 异常，**置信度 = 多数派占比**
（比如 4 行里 3 行一致，就是 0.75）。它不是「猜哪里可疑」，而是拿**同一列的模式**去比。

工具接受 `cells`（单元格映射）或 `path`（`.xlsx` 绝对路径），**二者给且只给一个**。

## 相关链接

- npm：<https://www.npmjs.com/package/dsh-excel-chat>
- GitHub：<https://github.com/hccccc01333/dsh-excel-chat>
- 版本说明：[Releases](https://github.com/hccccc01333/dsh-excel-chat/releases) · [CHANGELOG](CHANGELOG.md)
- 社区收录：[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)

## 已知限制

- Formula parsing is a lightweight scanner, not a full grammar: quoted strings are stripped and
  cell-like tokens followed by `(` are treated as function names. The awkward shapes that
  approach invites — `1E5` ahead of a real reference, a quote doubled inside a string, `LOG10`
  — are pinned by tests in `tests/formula.test.ts` rather than left to chance. A
  boundary review found all pinned cases parse correctly today, so the scanner stays
  lightweight instead of being replaced; the tests are what keep that claim honest.
- Whole-column references (`Sales!$H:$H`) and ranges over 10,000 cells now resolve against the **cells that actually exist in the workbook** instead of producing no or only corner edges. Cells that are merely possible in Excel's grid are intentionally not invented; empty cells outside the used area stay invisible to `excel_trace`.
- **The web panel edits the sheet you select in our tabs.** The grid library's edit event
  carries no sheet identity, so the panel disables the library's bottom bar and renders its
  own tab strip, handing the grid exactly one sheet at a time. The address is therefore
  unambiguous; the library's browser-only rename/add/delete tabs can no longer misdirect an
  edit. Tools and the CLI are unaffected.
- **Undo restores the file and the panel for in-place edits.** The grid caches the value it
  replaced before `/excel-set` and puts it back after `/excel-undo`, so the card no longer
  shows the old edited value. This is a local display overlay, not a fresh read: a later
  external change to the file still needs a new `excel_read` / `excel_preview` result.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=hccccc01333/dsh-excel-chat&type=Date)](https://star-history.com/#hccccc01333/dsh-excel-chat&Date)

## 贡献与反馈

发现 Bug 或有功能建议？欢迎提交 [Issue](https://github.com/hccccc01333/dsh-excel-chat/issues)，也欢迎直接提 [Pull Request](https://github.com/hccccc01333/dsh-excel-chat/pulls)。动手前请先读 [CONTRIBUTING.md](CONTRIBUTING.md)：测试、构建产物与文档同步规则都在里面。

如果这个插件帮你省下了查公式、核对 diff 的时间，欢迎给仓库点一个 [⭐ Star](https://github.com/hccccc01333/dsh-excel-chat)，让更多在 DeepSeek Harness 里处理表格的人找到它。

## 许可证

MIT © 2026 dsh-excel-chat contributors · [LICENSE](LICENSE)

<sub>[Project icon · SVG](.github/readme/icon.svg)</sub>
