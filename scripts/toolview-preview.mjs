/**
 * Generate a standalone preview of the four excel_* toolviews.
 *
 * The markup mirrors src/client/components.tsx and the stylesheet is imported
 * verbatim from src/client/styles.ts, so this file cannot drift from what the
 * real toolview renders. Open the result in a browser to review light/dark.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { TOOLVIEW_CSS } from '../src/client/styles.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'docs/toolview-preview.html')
const cards = resolve(root, '.assets-build')
const assets = resolve(root, 'assets')

/** Light-theme token demo, matching the tokens DSH publishes at runtime. */
const LIGHT_TOKENS = `color-scheme: light;
 --dsw-alias-bg-base:#ffffff; --dsw-alias-bg-layer-1:#ffffff; --dsw-alias-bg-layer-2:#f6f8fa;
 --dsw-alias-bg-overlay:#ffffff; --dsw-alias-border-l1:#d0d7de; --dsw-alias-border-l2:#afb8c1;
 --dsw-alias-brand-primary:#0969da; --dsw-alias-label-primary:#1f2328;
 --dsw-alias-label-secondary:#656d76; --dsw-alias-state-error-primary:#cf222e;
 --dsw-alias-state-idle-primary:#8c959f; --dsw-alias-state-success-primary:#1a7f37;
 --dsw-alias-state-warn-primary:#9a6700;`

function cardPage(body, height) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:760px;height:${height}px;padding:14px;background:#f2f4f7;font-family:"Microsoft YaHei","PingFang SC",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden}
  .demo{${LIGHT_TOKENS}}
  .demo-grid{width:100%;border-collapse:collapse;font:12px/1.4 system-ui;color:#1f2328;background:#fff}
  .demo-grid th,.demo-grid td{border-right:1px solid #d0d7de;border-bottom:1px solid #d0d7de;padding:5px 8px;text-align:left;min-width:70px}
  .demo-grid thead th,.demo-grid tbody th{background:#f6f8fa;color:#656d76;font-weight:500}
  .demo-grid td.sel{outline:2px solid #0969da;outline-offset:-2px}
  ${TOOLVIEW_CSS}
  </style></head><body><div class="demo">${body}</div></body></html>`
}

/** Mirrors UseButton in src/client/components.tsx. */
function useButton(text) {
  return `<span class="dshe-use"><button class="dshe-btn" type="button" title="${text}">填入对话</button><span class="dshe-use__tip" role="status"></span></span>`
}

const menu = `
<div class="dshe dshe-panel">
  <header class="dshe-panel__head"><div class="dshe-panel__heading">
    <span class="dshe-icon" aria-hidden="true">☆</span><div><span class="dshe-eyebrow">Workbench</span><h3 class="dshe-panel__title">能力清单</h3></div>
  </div><div class="dshe-flow"><span class="dshe-pill dshe-pill--accent">9 项可执行</span></div></header>
  <div class="dshe-panel__body">
    <ul class="dshe-sheets">
      <li class="dshe-sheet"><span class="dshe-sheet__name">订单</span><span class="dshe-sheet__meta">：6 行数据，5 列，表头：区域 / 产品 / 数量 / 单价 / 金额，含 6 个公式，有 7 处空值</span></li>
      <li class="dshe-sheet"><span class="dshe-sheet__name">经营报表</span><span class="dshe-sheet__meta">：2 行数据，4 列，表头：区域 / 金额 合计 / 台数 / 合计，含 4 个公式，有 4 处空值</span></li>
    </ul>
    <ol class="dshe-menu">
      <li class="dshe-menu__item"><span class="dshe-menu__num" aria-hidden="true">1</span><div><div class="dshe-menu__title">补空值</div><p class="dshe-menu__desc">空值填充：固定值 / 向上取最近值 / 向左取最近值。</p><code class="dshe-code">把 订单 的区域空值填 0</code></div>${useButton('把 订单 的区域空值填 0')}</li>
      <li class="dshe-menu__item"><span class="dshe-menu__num" aria-hidden="true">2</span><div><div class="dshe-menu__title">数据清洗</div><p class="dshe-menu__desc">去重、补空值、删空行空列、去空格、大小写、分列。</p><code class="dshe-code">把 订单 按“区域”去重，名称去掉首尾空格</code></div>${useButton('把 订单 按“区域”去重，名称去掉首尾空格')}</li>
      <li class="dshe-menu__item"><span class="dshe-menu__num" aria-hidden="true">3</span><div><div class="dshe-menu__title">公式体检 + 自愈</div><p class="dshe-menu__desc">检查公式有没有被弄坏，不对的自动修复并复验。</p><code class="dshe-code">检查 订单 的公式有没有错，不对的修掉</code></div>${useButton('检查 订单 的公式有没有错，不对的修掉')}</li>
    </ol>
    <p class="dshe-note">直接回复编号，或把示例话术发给我即可；做完不满意可以用 excel_undo 回滚。</p>
  </div>
</div>`

const insight = `
<div class="dshe dshe-panel">
  <header class="dshe-panel__head"><div class="dshe-panel__heading">
    <span class="dshe-icon" aria-hidden="true">◈</span><div><span class="dshe-eyebrow">Data insight</span><h3 class="dshe-panel__title">数据洞察</h3></div>
  </div><div class="dshe-flow"><span class="dshe-pill dshe-pill--error">2 重点</span><span class="dshe-pill dshe-pill--warn">2 提醒</span></div></header>
  <div class="dshe-panel__body">
    <dl class="dshe-stats">
      <div class="dshe-stat"><dt>工作表</dt><dd>2</dd></div><div class="dshe-stat dshe-stat--error"><dt>重点</dt><dd>2</dd></div>
      <div class="dshe-stat dshe-stat--warn"><dt>提醒</dt><dd>2</dd></div><div class="dshe-stat"><dt>信息</dt><dd>2</dd></div>
    </dl>
    <details class="dshe-group" open><summary>订单 · 4 条发现</summary>
      <ul class="dshe-findings">
        <li class="dshe-finding"><span class="dshe-sev dshe-sev--warn"><span aria-hidden="true">▲</span>提醒</span><span>订单!C（数量） 有 1 个空值（17%）。</span></li>
        <li class="dshe-finding"><span class="dshe-sev dshe-sev--alert"><span aria-hidden="true">!</span>重点</span><span>订单!E（金额） 有 6 个空值（100%）。</span></li>
        <li class="dshe-finding"><span class="dshe-sev dshe-sev--info"><span aria-hidden="true">i</span>信息</span><span>订单 含 6 个公式，可运行 excel_autofix 体检并修复。</span></li>
      </ul>
    </details>
    <div><p class="dshe-note" style="margin-bottom:5px">建议下一步</p><ul class="dshe-actions">
      <li class="dshe-action"><span class="dshe-action__label" title="把 订单 的 金额 空值填 0">补 金额 空值</span>${useButton('把 订单 的 金额 空值填 0')}</li>
      <li class="dshe-action"><span class="dshe-action__label" title="检查 订单 的公式有没有错，不对的修掉">体检公式</span>${useButton('检查 订单 的公式有没有错，不对的修掉')}</li>
    </ul></div>
  </div>
</div>`

const autofix = `
<div class="dshe dshe-panel">
  <header class="dshe-panel__head"><div class="dshe-panel__heading">
    <span class="dshe-icon" aria-hidden="true">✓</span><div><span class="dshe-eyebrow">Formula health</span><h3 class="dshe-panel__title">公式体检与自动修复</h3></div>
  </div><div class="dshe-flow"><span class="dshe-pill dshe-pill--accent">健康分 92</span><span class="dshe-pill">修复 1 处</span></div></header>
  <div class="dshe-panel__body">
    <p class="dshe-note" style="white-space:pre-wrap">体检：修复前 1 个异常，修复后 0 个。
已修复 1 处：订单!E5</p>
    <div class="dshe-flow">
      <div class="dshe-flow__box"><strong>1</strong><span class="dshe-flow__label">修复前异常</span></div>
      <span class="dshe-flow__arrow" aria-hidden="true">→</span>
      <div class="dshe-flow__box dshe-stat--success"><strong>0</strong><span class="dshe-flow__label">修复后异常</span></div>
      <span class="dshe-pill dshe-pill--success" role="status">✓ 公式一致</span>
    </div>
    <div class="dshe-table-wrap" role="region" aria-label="公式修复前后对照" tabindex="0"><table class="dshe-table">
      <thead><tr><th scope="col">单元格</th><th scope="col">修复前</th><th scope="col">修复后</th></tr></thead>
      <tbody><tr><th scope="row">订单!E5<span class="dshe-kind">formula</span></th><td><code class="dshe-old">=C5*D4</code></td><td><code class="dshe-new">=C5*D5</code></td></tr></tbody>
    </table></div>
    <div class="dshe-file"><span aria-hidden="true">↳</span><span>D:\\demo-sales-broken.repaired.xlsx</span><button type="button">打开</button></div>
  </div>
</div>`

const preview = `
<div class="dshe">
  <div class="dshe-grid-shell">
    <div class="dshe-grid-bar">
      <div class="dshe-flow"><span class="dshe-pill dshe-pill--accent">1 个工作表</span><span class="dshe-pill">可直接编辑</span></div>
      <button class="dshe-btn" type="button" aria-expanded="false">全屏查看</button>
    </div>
    <div class="dshe-grid-frame dshe-grid-frame--inline">
      <table class="demo-grid">
        <thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead>
        <tbody>
          <tr><th>1</th><td class="sel">区域</td><td>产品</td><td>数量</td><td>单价</td><td>金额</td></tr>
          <tr><th>2</th><td>华东</td><td>苹果</td><td>10</td><td>100</td><td>1000</td></tr>
          <tr><th>3</th><td>华北</td><td>苹果</td><td>12</td><td>100</td><td>1200</td></tr>
          <tr><th>4</th><td>华南</td><td>梨</td><td>6</td><td>150</td><td>900</td></tr>
        </tbody>
      </table>
    </div>
    <div class="dshe-grid-bar" style="margin-top:6px"><span class="dshe-note">改完回车 = 就地保存本地文件（自动备份 .bak，可撤销）</span><button class="dshe-btn" type="button">撤销本次修改</button></div>
  </div>
</div>`

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>excel_* 工具视图预览</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #eff1f4; }
  .demo { margin: 0 auto; padding: 20px; max-width: 760px; display: grid; gap: 18px; }
  .demo.light { color-scheme: light; --dsw-alias-bg-base:#ffffff; --dsw-alias-bg-layer-1:#ffffff; --dsw-alias-bg-layer-2:#f6f8fa; --dsw-alias-bg-overlay:#ffffff; --dsw-alias-border-l1:#d0d7de; --dsw-alias-border-l2:#afb8c1; --dsw-alias-brand-primary:#0969da; --dsw-alias-label-primary:#1f2328; --dsw-alias-label-secondary:#656d76; --dsw-alias-state-error-primary:#cf222e; --dsw-alias-state-idle-primary:#8c959f; --dsw-alias-state-success-primary:#1a7f37; --dsw-alias-state-warn-primary:#9a6700; }
  .demo.dark { color-scheme: dark; --dsw-alias-bg-base:#0d1117; --dsw-alias-bg-layer-1:#161b22; --dsw-alias-bg-layer-2:#21262d; --dsw-alias-bg-overlay:#1c2128; --dsw-alias-border-l1:#30363d; --dsw-alias-border-l2:#484f58; --dsw-alias-brand-primary:#4493f8; --dsw-alias-label-primary:#e6edf3; --dsw-alias-label-secondary:#9198a1; --dsw-alias-state-error-primary:#f85149; --dsw-alias-state-idle-primary:#6e7681; --dsw-alias-state-success-primary:#3fb950; --dsw-alias-state-warn-primary:#d29922; }
  .toolbar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; align-items: center; padding: 10px 20px; background: #24292f; color: #fff; }
  .toolbar button { padding: 5px 12px; border-radius: 6px; border: 1px solid #6e7681; background: #30363d; color: #fff; cursor: pointer; }
  .toolbar button[aria-pressed="true"] { background: #4493f8; border-color: #4493f8; }
  .demo-grid { width: 100%; border-collapse: collapse; font: 12px/1.4 system-ui; color: #1f2328; background: #fff; }
  .demo-grid th, .demo-grid td { border-right: 1px solid #d0d7de; border-bottom: 1px solid #d0d7de; padding: 5px 8px; text-align: left; min-width: 70px; }
  .demo-grid thead th { background: #f6f8fa; color: #656d76; font-weight: 500; }
  .demo-grid tbody th { background: #f6f8fa; color: #656d76; font-weight: 500; }
  .demo-grid td.sel { outline: 2px solid #0969da; outline-offset: -2px; }
  ${TOOLVIEW_CSS}
</style></head>
<body>
<div class="toolbar"><strong>excel_* 工具视图预览</strong><span>精确还原组件样式，切换主题查看亮/暗效果</span>
  <button type="button" data-theme="light" aria-pressed="true">浅色</button><button type="button" data-theme="dark" aria-pressed="false">深色</button>
</div>
<main class="demo light" id="demo">
  <section><h2 style="font-size:13px;color:#656d76;margin:0 0 6px">能力清单 · excel_menu</h2>${menu}</section>
  <section><h2 style="font-size:13px;color:#656d76;margin:0 0 6px">数据洞察 · excel_insight</h2>${insight}</section>
  <section><h2 style="font-size:13px;color:#656d76;margin:0 0 6px">公式体检与自动修复 · excel_autofix</h2>${autofix}</section>
  <section><h2 style="font-size:13px;color:#656d76;margin:0 0 6px">表格预览 · excel_read / excel_preview</h2>${preview}</section>
</main>
<script>
  const demo = document.getElementById('demo');
  const initial = new URLSearchParams(location.search).get('theme');
  if (initial === 'dark' || initial === 'light') {
    demo.className = 'demo ' + initial;
    document.querySelectorAll('.toolbar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === initial)));
  }
  document.querySelectorAll('.toolbar button').forEach((button) => {
    button.addEventListener('click', () => {
      const theme = button.dataset.theme;
      demo.className = 'demo ' + theme;
      document.querySelectorAll('.toolbar button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    });
  });
</script>
</body></html>
`

await writeFile(out, html, 'utf8')
console.log(`wrote ${out}`)

/** One card per README image, using the same markup as the combined preview. */
const CARD_SCENES = [
  { name: 'feature-menu', body: menu, height: 540 },
  { name: 'feature-insight', body: insight, height: 420 },
  { name: 'feature-autofix', body: autofix, height: 310 },
  { name: 'feature-preview', body: preview, height: 700 },
]
await mkdir(cards, { recursive: true })
await mkdir(assets, { recursive: true })

const browser = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'google-chrome',
].find((path) => path.includes('/') ? existsSync(path) : true)
const render = process.argv.includes('--render')
for (const scene of CARD_SCENES) {
  const htmlPath = resolve(cards, `${scene.name}.html`)
  await writeFile(htmlPath, cardPage(scene.body, scene.height), 'utf8')
  if (!render || browser === undefined) continue
  const pngPath = resolve(assets, `${scene.name}.png`)
  const result = spawnSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    `--screenshot=${pngPath}`, `--window-size=760,${scene.height}`,
    `file:///${htmlPath.replace(/\\/g, '/')}`,
  ], { stdio: 'ignore' })
  if (result.error || result.status !== 0) {
    console.error(`render failed for ${scene.name}: ${result.error?.message ?? `exit ${result.status}`}`)
  } else {
    console.log(`wrote ${pngPath}`)
  }
}
