# 右侧 Excel 面板（Web UI）方案

## 结论：可行，且安装插件即可获得

DeepSeek Harness Web 支持插件自带**前端客户端模块**：

- 插件包在 package.json 声明 `dsh.client`，并提供 `exports["./client"]`；
- web shell 启动时加载 `/plugins/<id>/client.js` 并运行其 `apply(ctx)`；
- 客户端插件可注入 UI slot、订阅会话事件、经 `connection` 调用 host 侧能力。

web 布局插件（`dsh-client-ui-layout`）声明了**右侧详情列 slot `details`**
（`scope: session`），当前由 ui-conversation 的 DetailsPanel 占据，并声明了
内层座位（如 tool-details）。这就是“右侧展示/修改 Excel”的挂载点。

## 目标体验

```
┌────────────┬───────────────────┬──────────────────┐
│ 会话列表    │ 对话（左侧）        │ Excel 面板（右侧） │
│            │  用户/agent 消息    │  工作表标签页      │
│            │  工具行（excel_*）  │  表格网格（可编辑） │
│            │                   │  公式体检结果      │
└────────────┴───────────────────┴──────────────────┘
```

用户安装 dsh-excel-chat 后，右侧自动出现“工作表”面板：

1. 会话里出现 `excel_read` / `excel_preview` / `excel_operate` 调用时，面板
   自动定位到当前工作簿并渲染；
2. 只读模式：显示工作表标签 + 表格（值/公式/类型），数据来自
   `excel_read` / `excel_preview`；
3. 编辑模式：单元格编辑 → 组装 `excel_operate.set` → 经 host RPC 执行 →
   面板刷新 + 展示公式体检结果（复用 excel_validate_formulas）；
4. 与 `excel_task` / `excel_autofix` 结果联动：面板展示修复前后差异。

## 架构

- 客户端模块：`src/client/`（React + slots + connection），随 npm 包分发
  （`exports["./client"]` + `dsh.client`）；
- 数据通道：面板 → `connection.call(channel, endpoint, payload)` → host 执行
  excel 工具 → 返回表格数据/编辑结果；
- 事件源：订阅会话的工具调用事件，或由工具输出携带结构化表数据（新增
  `excel_read` 的可选 `render` 负载）。

## 两个 API 已钉死（2026-08-15）

1. **挂载点**：`tool.call.toolview`（keyed slot，scope: session）——按工具名
   （如 `excel_read`）注册渲染器；用户在对话里点开 excel_* 工具行时，右侧
   details 列就渲染我们提供的表格。注册方式：
   `ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({ name: 'tool.call.toolview', key: 'excel_read' }, Component))`。
   这是 addititive 的（只接管我们自己的工具名，不替换整列）。
2. **数据通路**：只读展示**不需要 RPC**——面板直接读会话快照里已结算的工具
   结果（`ToolCallViewProps.block`）。编辑（M2）走 composer 提交自然语言指令，
   交给 agent 回路执行，无需客户端直连工具。

## 客户端构建与分发（已落地）

- `src/client/index.tsx`：client 插件，为 `excel_read/excel_preview`
  （表格）与 `excel_insight/excel_operate/excel_autofix/excel_task/excel_menu`
  （摘要）注册 toolview。
- `tsdown.client.config.ts`：tsdown 浏览器构建，产物
  `bundle/dist-client/client.js`（`__ModuleLoader__.load` 包裹，externals 走
  平台模块表；构建命令：`tsdown -c tsdown.client.config.ts`，用 harness
  工作区已装的 tsdown 运行）。
- `bundle/package.json`：`exports["./client"]` + `dsh.client`（inject ui-tool，
  platform web）+ `files` 含 `dist-client`。DSH 0.2.2 移除了
  `dsh-client-runtime`，命令通道改由核心的 typed Remote（`remote.commands`）
  提供，所以 inject 只留实际存在的 ui-tool；客户端调用同时兼容新旧两种
  `remote.commands.execute` 签名与返回结构。

## 实机验证（harness web + 真实模型）

- 启动 `pnpm dsh --profile web --port 5173`（profile 挂本地 bundle）后，
  boot 图包含 `dsh-excel-chat` client 入口；
- 浏览器实际拉取 `/plugins/dsh-excel-chat/client.js?rev=…`；
- `window.__DSH_MODULES__` 的 `factories` 与 `loadCache` 均含
  `dsh-excel-chat`（模块已注册并 materialize，无 page error）；
- 对话中 `excel_preview` 成功渲染 Markdown 表格（agent 回复内嵌）。

## M4 复查：ToolRow 外框（架构层已修正，实机截图仍缺）

当时的现象是：注册 `tool.call.toolview` 后正文由我们渲染，但自动化点击无法
触发「选中调用 → 打开右侧 details 列」，怀疑行外框被整体替换。

复查结论：现行实现不再替换整行。`Slots.listSubTree` 显示该座位是 **`keyed`**、
用途为「Keyed Tool view dispatched by wire name」，其键域按工具名分发；客户端
对每个 `excel_*` 工具分别调用 `ctx.slots.inject('tool.call.toolview', ...)` +
`ctx.slots.register({ name: 'tool.call.toolview', key: tool }, ExcelToolView)`
（见 `src/client/index.tsx`）。这符合 DSH `ui-plugin.md` 的「注入 + 注册」方式，
只占该工具行的正文区域，不接管 ToolRow chrome。

DSH 已在 2026-11-27 15:38 之后重启，进程启动时间晚于客户端 bundle 部署时间；
`Tool.listTools` 已能看到 `excel_find` 等 26 个工具。仍待验证：客户端 Slot 树的
`keyDomain` 只列所有者的分发键、不列插件占用者，当前 Inspect 也不接受
`root` 入参，无法据此确认 `excel_*` 正文占用者是否加载；「选中调用 → 右侧
details」的真人点击与截图仍未取得，因此实机效果不下结论。

## MVP 里程碑

1. 只读预览：右侧面板显示当前工作簿的表格（工具调用后自动出现）
2. 单元格编辑：编辑 → `excel_operate.set` → 刷新 + 体检
3. 与 goal/task/autofix 结果联动（修复差异视图）
4. 随 npm 包分发 + harness web 集成测试（复用 .demo-recorder 回放）

## 边界与下一步

- 面板属 harness Web 前端能力；插件负责提供 client 模块与数据契约。
- 服务端工具与验证逻辑不变（excel_operate / validate / autofix 已在插件内）。
- M1（只读展示）已就绪，且是**真正的电子表格网格**：客户端模块内嵌
  `x-data-spreadsheet`（MIT），显示列标/行号/格子/公式，样式随 bundle 注入；
  `excel_preview` 额外返回结构化 `sheets` 供网格渲染。
- M2（单元格编辑）已就绪：网格直接编辑 → `inputActions.setDraft` + `submit`
  把指令交给 agent 执行 `excel_operate.set` 并重新预览。
- M3（修复差异视图）已就绪：`excel_autofix` / `excel_task` 渲染为
  “单元格 / 修复前 / 修复后”表格与逐步验证摘要。

实机验证（2026-08-16）：对话中 `excel_read` / `excel_preview` 的工具行渲染出
`.x-spreadsheet` 网格（`hasXspreadsheet` / 列头均存在，无运行时错误），截图
`assets/panel-preview.png`。

## 就地实时编辑 + 回滚（M5，2026-08-16）

面板编辑不再依赖 agent 回路：客户端经 `remote.commands` 直调插件注册的
**slash 命令**，就地修改本地文件：

- `/excel-set {"path","cell","value"}`：先备份 `<path>.bak`，就地写入原文件，
  写 patch 审计日志（`<path>.patch.json`），返回公式体检异常数；
- `/excel-undo {"path"}`：按审计日志回滚最近一次就地修改。

面板：编辑回车 = 就地保存（提示“已就地保存…备份…”），并显示
**“撤销本次修改”**按钮；回滚后网格用原始数据重新渲染。因为宿主命令回执里没有
新工作簿内容，这里靠客户端缓存被替换前的单元格值做本地覆盖（`applyCellOverrides`），
不是重新读盘；文件被外部改动后仍需一次新的 `excel_read` / `excel_preview`。

实机验证：网格 + “就地保存本地文件”提示 + 撤销按钮均渲染；就地读写/回滚由
`tests/live-edit.test.ts` 单元测试覆盖（文件在磁盘上真实变化并恢复）。
自动化点击 canvas 编辑器在无头环境下不稳定（x-data-spreadsheet 的画布交互），
真人点按即可完成一次编辑。

## 大表显示（M6，2026-09-07，issue #3）

行数/列数较多时面板显示不全的修复（`src/client/index.tsx`）：

- **显示上限**：行 200 → 2000，新增列上限 100；超限时在表格下方提示
  “已显示前 2000 行 × 100 列”，不再静默丢数据；
- **全屏**：网格上方新增「全屏」按钮，以 `position:fixed` 覆盖层占满窗口
  （Esc 或按钮退出；窗口缩放自动重建网格，视口高度跟随窗口）；内联视口
  也从 420px 提升到 560px（v0.47.0 起改为默认折叠的 320px）；
- **滚动**：x-data-spreadsheet 内建横/纵滚动条，行×列超过视口即可滚动；
- **宽表编辑修复**：`cell-edited` 的列名换算从 `String.fromCharCode(65 +
  colIndex)`（第 27 列起产出非法引用）改为 Excel 进制换算（AA/BZ/…），
  编辑结果写回的单元格引用与真实列一致。

## 卡片抢焦点 / 输出上下跳（M7，2026-11-04，issue #6）

现象：右侧表格卡片像是一直握着焦点，对话输出上下来回跳。

**根因是渲染期解析**。`ExcelToolView` 在渲染体里 `JSON.parse` 工具结果，每次
渲染都得到一个新的 `sheets` 数组，而 `SpreadsheetView` 的 `useEffect` 以这个数组
（引用相等）为依赖 —— 对话每渲染一次就拆掉重建一次网格。重建是「先 `innerHTML = ''`
再 `new Spreadsheet(...)`」，新网格构造时立刻量尺寸（强制布局）；就在容器为空的
那一瞬，外层滚动容器把 `scrollTop` 夹回顶部，宿主随后把输出滚回底部，下一帧重复。
流式输出时每个 token 触发一次，于是肉眼看到的是持续跳动。

**三条不变量**，以后改这块别再破坏：

1. **解析一次，不解析每帧**：结果文本 → `useMemo`，`sheets` 的引用必须稳定；
   网格的重建只由内容变化或全屏切换触发。
2. **网格不许定义全局行为**：库把「最后一次 window click 落在网格内」当粘性标志，
   之后在 `window` 上接管方向键 / Ctrl+Z / 粘贴并 `preventDefault()`。点过一格，
   composer 的方向键就失灵。现在这些处理器只对**网格外的文本输入**放行；
   编辑器 `focus()` 强制 `preventScroll`，编辑单元格不再滚动整个输出列。
3. **尺寸自己给**：`view.width` 的默认值是整窗宽（`documentElement.clientWidth`），
   放进几百像素的详情列会画出一张被裁掉的表，自带横向滚动条落在可视区外。
   现在宽度来自列宽测量 + `ResizeObserver`；高度仍是 560px（全屏为窗口高 - 96；
   v0.47.0 起内联高度改为 320px，卡片默认折叠，展开状态由宿主 `useDisclosure` 管理）。

另外：库没有 `destroy()`，`resize/click/paste/keydown` 全绑在 `window` 上，
构造期记录下来、卸载时移除。

（库的底部工作表栏现已关闭：它的「+ 新建表」和重命名只存在于浏览器里，工作簿
并不知道，而编辑事件又不带工作表身份。切表改由面板自己的标签条负责，每次只把
当前工作表交给网格，因此地址不会落到错误的表上。）

纯计算部分（A1 解析、显示上限、网格载荷）抽到 `src/client/view-model.ts`，
DOM 守卫（window 监听回收、按键归属、编辑器焦点）抽到 `src/client/dom-guards.ts`，
分别由 `tests/client-view-model.test.ts` 与 `tests/client-dom-guards.test.ts` 覆盖
（jsdom，不需要 React）；`index.tsx` 只留组件与事件编排。

## 紧凑卡片与新增结果卡（v0.47.0）

- 所有专用结果卡统一使用 `ToolCard`：头部一行标题 + 摘要 + 徽标始终可见，默认
  折叠；点标题展开或收起，展开状态走宿主 `useDisclosure` 并随外层轮次重置。
  展开正文最高 `min(420px, 68vh)` 并内部滚动；折叠时不挂载正文（也不创建
  x-data-spreadsheet 实例），全屏按钮展开后仍把网格提升为 fixed 覆盖层。
- 长内容在组件内截断并提示剩余数量：结构画像每表最多 24 列、公式异常最多
  30 条、依赖追踪每侧最多 40 个节点、工作簿对比最多 100 行。
- 新增 5 个 `tool.call.toolview` 注册：`excel_profile`（列画像表）、
  `excel_semantic_profile`（列角色/粒度/派生指标/关联键）、
  `excel_validate_formulas`（异常/错误/循环引用）、`excel_trace`（上下游节点
  与深度截断提示）、`excel_diff_workbook`（新增/删除/修改与前后对照）。
