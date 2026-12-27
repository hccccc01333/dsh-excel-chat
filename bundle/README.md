# dsh-excel-chat — 和 Excel 对话，把活干完

**简体中文 | [English](README.en.md)**

[![npm version](https://img.shields.io/npm/v/dsh-excel-chat)](https://www.npmjs.com/package/dsh-excel-chat)
[![GitHub release](https://img.shields.io/github/v/release/hccccc01333/dsh-excel-chat)](https://github.com/hccccc01333/dsh-excel-chat/releases)
[![license](https://img.shields.io/github/license/hccccc01333/dsh-excel-chat)](https://github.com/hccccc01333/dsh-excel-chat/blob/master/LICENSE)
[![dsh.so 风险评级与安装验证](https://www.dsh.so/badge/dsh-excel-chat.svg)](https://www.dsh.so/artifact/dsh-excel-chat/)

<sub>第三方（[dsh.so](https://www.dsh.so/artifact/dsh-excel-chat/)）对发布版本做静态安全扫描与
安装运行验证：当前 **风险 low**、0 条严重/高危/中危发现、未检测到外部凭据。</sub>

![dsh-excel-chat](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/banner.png)

![能力一览](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/feature-grid.png)

在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 里用自然语言
操作 Excel：说一句「给 D 列加毛利公式、表头加粗、冻结首行、加筛选」，agent 会自动
调用 `excel_operate` 完成；**每次编辑后自动体检公式有没有被弄坏**，也可以让它
「检查这个表哪里算错了」并确定性修复。全程在对话里完成，不用记 Excel 的操作路径。

## 两个不一样的地方

**一、编辑后自动体检，而不是改完就交差。**
Excel 最烦的不是不会写公式，而是公式被**静默弄坏**——拖拽填充把范围截短、插入行后
引用错位、查找失败返回 `#N/A`，Excel 不报错，只是数字开始不对。本插件在每次
`excel_operate` / `excel_task` 之后自动跑一遍公式体检（列内 pattern 一致性、硬编码、
空行断链、循环引用、错误值），发现问题可以用确定性修复器改回来，并把修复前后差异
摆给你看。`excel_undo` 还能按审计日志整体回滚。

**二、核心能力不依赖本机装 Excel。**
公式校验/修复、读写、样式、汇总、合并、邮件合并、插入图片都是**纯 XML 层实现**，
在 macOS / Linux / Windows 上都能跑。只有图表创建改参、原生数据透视表、图表导出
PNG、视觉评审、PDF 导出需要 Windows + 本机 Excel（走 COM）。

## 安装

前提：已安装 DeepSeek Harness（`dsh` CLI 或桌面端）。

```sh
dsh plugin --profile demo add dsh-excel-chat
dsh web --profile demo
```

<sub>**想让我们知道有人在用？** 官方命令不上报任何东西，所以我们看不见使用者 ——
[公开安装计数](https://deepseek1024.com/plugins/hccccc01333/dsh-excel-chat)至今是 0。
换成社区市场的可追踪 CLI 即可（命令与官方**完全等价**，只是额外上报一条**匿名**安装结果）：</sub>

> `npx dsh1024 plugin --profile demo add dsh-excel-chat`

<sub>第三方工具（MIT），不是本项目的依赖。不想用就忽略，官方命令一直有效。</sub>

从源码或本地目录安装也可以（`prepare` 会自动构建）：

```sh
dsh plugin --profile demo add ./bundle
```

## 5 分钟上手

仓库里带了一份**没有真实业务数据**的示例工作簿 `examples/sales-ledger.xlsx`
（10 条编造的订单），里面故意留了一格静默损坏的公式。拖进对话，照着说三句：

1. 「看一下这份台账有没有问题」——它会指出金额列里那一格公式的问题
2. 「修掉它」——修复后复验（判定是确定性的，不靠模型自我感觉）
3. 「按区域汇总金额，输出到新表」——生成汇总表，表头加粗、冻结首行

**不想先装 dsh 也行**：克隆仓库后 `npm run demo` 会在示例文件的副本上跑一遍
「改表 → 体检 → 修复 → 复验 → 输出」，打印引擎的真实输出 —— 这五步都不需要模型。
输出内容由测试钉住，少一个阶段、或者修复失效了，测试会红。

### 对话里的快捷命令

| 命令 | 作用 |
| --- | --- |
| `/excel-set` | 直接设置某个单元格的值（绕过规划器，最快路径） |
| `/excel-undo` | 按审计日志回滚上一次 `excel_operate` 编辑 |
| `/excel-doctor` | 自检：插件是否加载、工具注册数、bundle 与当前 dsh 是否兼容 |

工具没出现时先跑自检——它会把「插件没被加载」和「加载了但注册失败」区分开：

```sh
dsh-excel-chat-doctor                                    # npm 全局 / npx 可用时
~/.dsh/profiles/demo/node_modules/.bin/dsh-excel-chat-doctor
```

### 切换语言

插件默认用中文输出（体检报告、数据洞察、能力菜单、修复摘要、操作警告、doctor 自检）。
在 profile 的 `cordis.patch.yml` 里加一条覆盖即可切成英文：

```yaml
- id: vera
  config:
    language: en        # zh（默认）| en
```

**工作簿里的数据不会被翻译**——汇总标签（`总计`）、生成的表名（`-汇总`）、岗位模板名
都是写进文件的产物，而且有代码依赖它们（`patterns.ts` 正是靠 `总计`/`小计` 识别并跳过
汇总行），翻译会让行为静默改变。用户自己的表名、列名、单元格内容当然也保持原样。

## 可以这么说

- 「帮我把 report.xlsx 做成报表：D 列毛利、E 列合计、表头加粗、冻结首行、加筛选」
- 「检查 sales.xlsx 的公式哪里错了并修复」
- 「按区域生成透视表和柱状图」
- 「这张表有什么问题？」——会先跑数据洞察 + 公式体检，再给下一步建议
- 「先给我看看这个文件」——输出列类型/缺失/唯一值/样例，以及建议读取范围

## 可靠性

146 个职场任务的[自建评测语料](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark.md)
（ExcelBench lite：编辑 79 / 分析 27 / 公式 22 / 多步工作流 18）；已发布的 goal 模式
86%（glm-5.3-flash）/ 52%（DeepSeek 基线）来自更早的 100 题语料，不作当前成绩。[逐次跑分的公开结果表](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark-results.md)
由原始输出生成，任何人都能跑一行加进去；失败归因、复测方式与已知局限
都写在评测文档里。单元测试在 CI 上全绿（`node --test tests/*.test.ts`）。

## ReSheet 截图复活

把一张清晰的表格截图粘贴到 DSH，发送“恢复成可以计算的 Excel”。展开 `excel_resheet` 卡片，在原图、对照、表格之间切换。双击数字或公式并按回车修改，点击任一视图中的单元格可定位另一侧的对应区域。选择“核对”查看冲突，整列确认会跳过冲突和已修改的单元格。可放大工作台，点击“引用”或“变化”中的地址跳到关联单元格。支持撤销和重做最近一次修改。

如果当前模型不支持图片，在用户配置的 `cordis.patch.yml` 中给插件指定 DSH 已注册的视觉模型。将示例中的路由和模型名换成实际值。如果聊天入口拒绝粘贴图片，可以在消息中提供本机图片绝对路径。

```yaml
- id: vera
  config:
    visionProvider: "your-vision-provider"
    visionModel: "your-vision-model"
```

**识别模式**。在上面的插件配置中设置 `resheetMode`，或在请求中说“用本地 OCR 恢复”或“混合识别并局部复核”。`excel_resheet` 的 `mode` 省略或为 `auto` 时沿用配置。无需安装 Python。

| 模式 | 图片处理方式 |
| --- | --- |
| `vision`（默认） | 将图片或长表分段发给配置的视觉服务。省略两项视觉路由配置时沿用会话模型。支持 PNG、JPEG、WebP、GIF。 |
| `local` | Windows 系统 OCR 在本机按多种尺寸读取单元格，插件不调用视觉模型。配置为此模式时，工具不能切换到联网识别。 |
| `hybrid` | 先在本地识别。只把疑点和计算冲突的裁片拼成一张图发给视觉服务，每张原图最多 12 格且不超过总格数的四分之一。无疑点时不调用。配置为此模式时禁止整图视觉识别。 |

本地与混合模式需要 Windows 文字识别语言包和 DSH 的 Sharp 组件，适合网格清楚的单张矩形表格。每张 PNG/JPEG 最多 600 万像素和 2,000 个有内容的格子。小字号、压缩、复杂合并和中英文混排可能误识别，尤其要核对编号、小数点和百分比。复核不一致时保留本地读数，选中疑点可手动采用复核值。复核失败不转发整图。有识别依据时，导出文件的 OCR 页会记录多次读数。

本地 OCR 会对单字符和短数字补读。数值列中的 S、负号和百分比小数点需要原图笔画支持才会修正。单字母列里突然出现的数字会提示核对。点选单元格可查看初读、再次识别和补读依据，导出的 OCR 页也会保留这些记录。模糊图片中的连续数字仍可能漏读。

本地和混合模式会根据文字边缘、对比度和行高决定是否增强，只处理本机副本。混合模式优先复核计算冲突、相关的可疑输入和表头。对于低清截图，插件将同一疑点的原图裁片与增强裁片并排发送，每张截图最多请求一次。超出限额的疑点仍可手动核对。读数有分歧时，可选择“采用增强值”或“采用复核值”，两者都按字面值写入。导出的 OCR 页会保留增强读数。

**校对与重算**。选中单元格，展开“校对原图读数”手填截图中的文字。也可以确认原图读数、采用增强值或复核值。多处视觉建议有分歧时，在“批量核对视觉建议”中勾选要采用的读数。一次校对可整体撤销。系统会用校对后的读数重新识别字段、验证公式，再应用已有的手动编辑和试算值。未解决的计算冲突仍需确认。“保留原值”会固定该格的原始值。直接双击改值用于编辑或试算，不改变原图校对依据。导出的 Original 页保留初始读数，OCR 页记录校对值和来源。

**隐私范围**。以上限制仅针对 ReSheet 的识别请求。直接粘贴的图片可能已随聊天消息发给会话模型。敏感截图建议配置 `resheetMode: local` 并使用本机绝对路径。路径仍属于聊天内容。首次本地或混合恢复仅向聊天返回统计、位置和提示，后续查询单元格、计算及导出工具可能返回数据。DSH 0.3 工作台使用会话接口，旧版宿主可能记录命令结果。

- `excel_resheet` 恢复当前消息的截图，也可按顺序在 `images` 中传入图片绝对路径。设置 `inferFormulas: false` 可只恢复数值。单张截图在同一会话使用相同附件、模型和推断设置时可复用原始识别结果。需要重新识别时传 `fresh: true`。
- `excel_review_recovery` 查看原文、候选公式、计算值、匹配行和异常地址。评分用于排序。样本不足、候选难以区分或数据冲突时保留原值。
- `excel_recalculate` 默认只试算。比如“如果 E 列单位成本下降 10%，利润增加多少？”对应 `column: "E"` 和 `factor: 0.9`。明确要求修改时才设 `commit: true`。公式支持表内四则运算、括号及单个区域的 SUM、AVERAGE、MAX、MIN。循环引用、除零或无效引用会取消整批修改。
- `excel_resheet_export` 导出新文件。默认写到用户主目录，也可以传入尚不存在的 `outPath`。ReSheet 页保存当前值、公式和缓存结果，Original 页保留识别原文。后续 ExcelChat 工具可使用返回的 `outputPath`。

后续工具沿用首次返回的 `recoveryId`。工作台显示“已保存到本机”后，可以在重启后展开原会话卡片继续编辑、撤销或重做。最近 16 份结果缓存在内存中，更早的草稿按需读取。原图依赖 DSH 附件，附件不可用时仍可编辑表格并导出。

对于网格清晰的长表（PNG 或 JPEG，至少 48 行），ReSheet 可使用宿主的 Sharp 沿完整行边界自动切分单张截图。最多切为 8 段，同时处理 2 段，格式不完整时整张表最多额外重试 2 次。分段会作为 DSH 附件保存并分别发送给配置的视觉模型，消耗模型额度。设置 `segmentReSheet: false` 可关闭分段。无法可靠切分时走整图识别。系统按原位置核对行列并拼接，保留重复记录，再对整表推断公式。长表可在公式栏左侧输入地址并回车，让原图和表格同步定位。

草稿默认写入 `<DSH_HOME>/storages/excel-chat/resheet.sqlite`（通常在 `~/.dsh` 下）。数据库包含原始识别文本、公式、附件引用和编辑内容，未额外加密，不随会话删除自动清理。敏感数据可在插件配置中设置 `persistReSheet: false`，关闭本地草稿读写，已有记录保留。若显示“临时草稿”，请在关闭或切换大量表格前导出。升级前仅存于内存的旧卡片需重新发送截图。

**动态计算器**。打开“试算”，用滑块或数字框同时调整多个输入。默认按比例调整全部可用明细，销量允许小数。选择单行可直接输入新值。利润率按销售额加权。最多保留三个方案，可点击恢复参数。切换范围、修改草稿或关闭卡片会清空对比。试算在本机进行，点击“应用到表格”才会整批写入，支持一步撤销。应用后可导出 Excel。

计算器从已生效的同行公式中提取共有的数值输入和结果列，排除汇总行、待核对行和缺少可用公式的行。用 `excel_review_recovery` 不带地址可查看 `calculator` 的输入列、输出列和跳过行。用 `excel_recalculate` 传 `adjustments: [{column:"C",factor:1.2},{column:"E",factor:0.9}]` 可试算销量增加 20%、单位成本下降 10%。也可指定 `row: 2` 和 `adjustments: [{column:"B",value:120}]` 单独试算 B2。接口的百分比值用小数表示，工作台单行输入用百分数。

**连续截图拼接**。把同一张表的 2–6 张截图按从上到下的顺序粘贴在同一条消息里，发送“拼成一张可计算的表”。每张截图分别调用视觉服务。保持列顺序一致，可重复完整表头。相邻两图请保留至少两条不同、各自唯一且有两格以上内容的完整重叠记录。程序只按两图首尾逐格相同的唯一重叠区拼接，保留区外重复记录。整表上限 2,000 行、64 列、12,000 格。

遇到歧义时，可重发截图并明确相邻两图各重叠多少条数据。例如三张图依次重叠两行、零行时使用 `overlapRows: [2, 0]`，不计重复表头。零行会保留所有明细。指定的重叠数据必须完全一致。点击“图 1”“图 2”可核对同一条记录在不同原图中的位置。导出的 Sources 页记录原图行与工作表行的对应关系。使用下方命令时将 `--corpus 1000` 换为 `--stitch` 可验收双图拼接、跨图重算和 Excel 回读。

暂不支持横向拼接、透视校正或任意 Excel 函数的推断。

## 工具

**理解文件**

- `excel_read` — 精确读取单元格状态（值/公式/类型/格式/合并/数据有效性）
- `excel_profile` — 大表速览：表头、每列类型/缺失/唯一值/区间/样例 + 建议读取范围
- `excel_semantic_profile` — 语义画像：列角色（时间/维度/指标/标识）、粒度、跨表关联键
- `excel_menu` — 不知道怎么描述就给菜单：一句话摘要 + 清洗/报表/透视/图表等可选方案
- `excel_insight` — 数据洞察：摘要 + 缺失/重复/异常值/负值/空格等体检 + 下一步建议
- `excel_preview` — 表格预览：Markdown 表格（对话内展示）+ HTML 预览文件
- `excel_find` — 全工作簿查找：文本/整格/正则、值或公式，返回表名+单元格地址

**公式**

- `excel_validate_formulas` — 公式静默错误检测（列 pattern、hardcode、空行、循环引用、错误值）
- `excel_compile_formula` — Formula IR → 确定性 Excel 公式
- `excel_explain_formula` — 公式白话解释（函数、引用区域、跨表引用）
- `excel_trace` — 公式依赖链路：引用（它读了谁）/ 从属（谁读了它），可指定层数
- `excel_find_errors` — 列出所有错误值单元格，附产生它的公式与按错误码计数
- `excel_repair_formulas` — 确定性修复 + 可选 LLM 修复，输出 `.repaired.xlsx` 并复验
  （可用 `autoTable` 自动识别表头）
- `excel_autofix` — 一键自愈：体检 → 修复 → 复检 → 人话汇报，附带隐藏健康报告表
- `excel_health_report` — 把体检报告写进工作簿本身（隐藏表：健康分 + 异常清单）

**操作与任务**

- `excel_operate` — 职场级 Excel 操作：写值（自动类型识别）、填充/序列、行列增删、
  复制/移动/转置、格式刷、公式转值、排序（多键/按颜色/自定义序列）、`report` 一键
  报表、分类汇总、动态透视、交叉表、两表关联回填、高级筛选、样式、数据有效性、
  条件格式、自动筛选、结构化表格、插入图片、导入/导出 CSV（导出默认加公式注入
  防护，导入会还原）、页面设置、页眉页脚、命名区域、冻结窗格、隐藏行列、分组折叠、
  超链接、批注、迷你图、查找替换、工作表保护、邮件合并、数据清洗（去重/补空/分列/
  大小写/全角半角）、模糊匹配；操作后自动复验公式并写审计日志
- `excel_task` — 多步编排（每步自动体检/修复）+ **goal 闭环**（LLM 规划 → 执行 →
  验证 → 未达成自动重规划）
- `excel_undo` — 按审计日志回滚 `excel_operate` 的编辑（单元格类型一并还原）
- `excel_diff_workbook` — 两个 workbook 的单元格差异

**图表与导出**

- `excel_validate_charts` — 图表结构校验
- `excel_validate_charts_visual` — Excel 导出 PNG + 视觉 LLM 评审（Windows）
- `excel_create_chart` / `excel_modify_chart` — 用本地 Excel 创建与修改图表（类型、
  标题、图例、坐标轴，Windows）
- `excel_create_pivot` — 原生数据透视表（多行/列字段、筛选器 + 值字段，Windows）
- `excel_export_charts` — 用本地 Excel 把图表导出为 PNG（Windows）
- `excel_export_pdf` — 用本地 Excel 把工作簿或单个工作表导出为 PDF（Windows）

## 实际效果

| 公式体检 + 自动修复：差异一目了然 | 数据洞察：自动发现数据问题 |
| --- | --- |
| ![excel_autofix](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/feature-autofix.png) | ![excel_insight](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/feature-insight.png) |

![公式静默损坏的检出与修复](https://raw.githubusercontent.com/hccccc01333/dsh-excel-chat/master/assets/before-after.png)

截图都是 DeepSeek Harness Web 里真实模型调用工具后、在消息流工具行内渲染出的结果。
更多截图与架构说明见
[GitHub 仓库首页](https://github.com/hccccc01333/dsh-excel-chat)。

## 文档

- [完整使用指南](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/usage.md)（场景、参数、平台限制、常见问题）
- [评测方法与结果](https://github.com/hccccc01333/dsh-excel-chat/blob/master/docs/benchmark.md)
- [更新日志](https://github.com/hccccc01333/dsh-excel-chat/blob/master/CHANGELOG.md)

## 开发

```sh
npm run build      # 源码安装时 prepare 会自动执行
node --test tests/*.test.ts
```

License: MIT
