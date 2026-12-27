// Counts are initialized BEFORE recognition. A missing case must not improve
// recall, preservation, or the probability of a successful end-to-end run.
const near = (x,y) => typeof x==='number' && Math.abs(x-y)<1e-8
const lookup = sheet => new Map(sheet.cells.map(c=>[c.address,c]))
const sameRanges = (a,b) => [...a].sort().join(',')===[...b].sort().join(',')
export function startCase(test) {
  return {
    name:test.name, scenario:test.kind ?? test.name, quality:test.quality ?? (test.blurred ? 'blur' : 'clean'),
    expectedRows:test.rows.length, expectedColumns:test.rows[0].length,
    cells:test.rows.flat().length, nonempty:test.rows.flat().filter(Boolean).length,
    expectedFormulas:Object.keys(test.truth).length, plannedChanges:test.changes.length,
    expectedConflicts:test.conflicts?.length ?? 0, ambiguous:Boolean(test.ambiguous),
    correct:0, nonemptyCorrect:0, aligned:0, recalled:0, high:0, highCorrect:0, conflictHits:0,
    verifiedFormulas:0, calculations:0, perturbations:0, attempted:0, preserved:0,
    issues:[], exportVerified:false,
  }
}

export function scoreRecovery(entry,test,sheet) {
  const actual = lookup(sheet)
  const { rows, columns, headerRow, mergedRanges } = sheet
  const misses = [], offsets = [], missing = [], wrong = [], unsafe = []
  const expected = test.rows
  const conflicts = sheet.cells.filter(c=>c.status==='conflict').map(c=>c.address)
  const known = test.conflicts ?? []
  Object.assign(entry,{rows,columns,headerRow,mergedRanges,conflicts:conflicts.length,conflictAddresses:conflicts})
  entry.structure = rows===expected.length && columns===expected[0].length &&
    headerRow===(test.headerRow ?? 1) && sameRanges(mergedRanges,test.mergedRanges ?? [])
  if (!entry.structure) entry.issues.push('structure')
  entry.conflictHits = known.filter(a=>conflicts.includes(a) && !actual.get(a).formula).length
  if (entry.conflictHits!==known.length || conflicts.length!==known.length) entry.issues.push('conflicts')
  for (const [r,row] of expected.entries()) for (const [c,text] of row.entries()) {
    const address = String.fromCharCode(65+c)+(r+1)
    const cell = actual.get(address)
    if (cell?.rawText===text) {
      entry.correct++
      if (text) entry.nonemptyCorrect++
    } else misses.push(address)
    const box = (cell?.coveredBy ? actual.get(cell.coveredBy) : cell)?.bbox
    const x = test.left+(c+0.5)*(test.cw ?? 160)
    const y = test.top+(r-(test.pages && r>=11 ? 7 : 0)+0.5)*(test.rh ?? 64)
    if (box && box.x<=x && x<box.x+box.width && box.y<=y && y<box.y+box.height) entry.aligned++
    else offsets.push(address)
  }
  for (const [address,{formula}] of Object.entries(test.truth)) {
    const candidates = sheet.formulas.filter(g=>g.expressions[address])
    if (candidates.some(g=>g.expressions[address]==='='+formula)) entry.recalled++
    else missing.push(address)
    if (test.ambiguous && (actual.get(address)?.status!=='pending' ||
      !candidates.some(g=>g.expressions[address]==='=B'+address.slice(1)+'*D'+address.slice(1)))) unsafe.push(address)
  }
  // Only automatically installed recommendations at >=.95 count here.
  // A user's column confirmation must never improve automatic precision.
  for (const cell of sheet.cells) {
    if (!cell.formula) continue
    const exact = !test.ambiguous && cell.formula==='='+test.truth[cell.address]?.formula
    if (!exact) wrong.push(cell.address)
    if (sheet.formulas.some(g=>g.score>=0.95 && g.expressions[cell.address]===cell.formula)) {
      entry.high++
      if (exact) entry.highCorrect++
    }
  }
  entry.automatic = sheet.cells.filter(c=>c.formula).length
  entry.mismatches = misses
  entry.flaggedErrors = misses.filter(a=>sheet.warnings.some(w=>w.address===a)).length
  entry.ambiguityProtected = test.ambiguous && !unsafe.length && !wrong.length
  for (const [metric,addresses] of Object.entries({text:misses,alignment:offsets,candidates:missing,automatic:wrong,ambiguity:unsafe})) {
    if (addresses.length) entry.issues.push(metric+' '+addresses.slice(0,8).join(','))
  }
}

export function scoreFormulas(entry,test,sheet) {
  const cells = lookup(sheet)
  const missing = []
  for (const [address,{formula,result}] of Object.entries(test.truth)) {
    const cell = cells.get(address)
    if (cell?.formula==='='+formula) entry.verifiedFormulas++
    else missing.push(address)
    if (cell?.formula && near(cell.value,result)) entry.calculations++
  }
  entry.missingFormulas = missing
  if (missing.length || sheet.cells.filter(c=>c.formula).length!==entry.expectedFormulas) entry.issues.push('formulas')
  if (entry.calculations!==entry.expectedFormulas) entry.issues.push('calculation')
  for (const id of test.conflicts ?? []) {
    const cell = cells.get(id)
    const original = test.rows[Number(id.slice(1))-1][id.charCodeAt(0)-65]
    if (cell?.status!=='conflict' || cell.formula || !near(cell.value,Number(original))) entry.issues.push('conflict not protected '+id)
  }
}

export function scoreChange(entry,step,sheet) {
  const cells = lookup(sheet)
  const wrong = Object.entries(step.results ?? { [step.target]:step.expected }).filter(([id,expected])=>{
    const c = cells.get(id)
    return !c?.formula || !near(c.value,expected)
  }).map(([id])=>id)
  if (!near(cells.get(step.input)?.value,step.newInput)) wrong.push(step.input)
  if (!wrong.length) entry.perturbations++
  else entry.issues.push('edit '+step.input+'='+step.newInput+' → '+wrong.slice(0,6).join(','))
}

export function scoreBook(entry,original,final,book) {
  const main = book.getWorksheet('ReSheet'), raw = book.getWorksheet('Original')
  if (!main || !raw) throw Error('Missing ReSheet or Original worksheet')
  entry.opened = true
  const errors = []
  for (const cell of original.cells) {
    if (raw.getCell(cell.address).value!==cell.rawText) errors.push('Original!'+cell.address)
    else if (cell.address.charCodeAt(0)-64<=entry.expectedColumns && Number(cell.address.slice(1))<=entry.expectedRows) entry.preserved++
  }
  if (!sameRanges(main.model.merges,final.mergedRanges)) errors.push('merges')
  entry.exportedFormulas = 0
  for (const cell of final.cells) {
    if (cell.coveredBy) continue
    const saved = main.getCell(cell.address)
    if (cell.formula) {
      if (saved.formula===cell.formula.slice(1) && near(saved.result,cell.value)) entry.exportedFormulas++
      else errors.push(cell.address)
    } else if (saved.value!==cell.value) errors.push(cell.address)
    if (cell.dataType==='percentage' && !saved.numFmt?.includes('%')) errors.push('format '+cell.address)
  }
  if (errors.length) throw Error('Workbook mismatch '+errors.slice(0,8).join(','))
}

function stat(hit,total,target) {
  const rate = total ? hit/total : null
  return { hit,total,rate,target,met:rate===null || target===undefined ? null : rate>=target }
}
export function summary(entries,real) {
  const sum = key => entries.reduce((n,e)=>n+Number(e[key] ?? 0),0)
  const clean = entries.filter(e=>e.quality==='clean')
  const simple = clean.filter(e=>!['merged','long','stitch','tiered','regions','desktop'].includes(e.scenario))
  const text = (set,target) => stat(set.reduce((n,e)=>n+e.nonemptyCorrect,0),set.reduce((n,e)=>n+e.nonempty,0),target)
  const recognized = entries.filter(e=>e.mismatches)
  const metrics = {
    ...(real ? {ocr:text(entries),cleanOCR:text(clean,0.99),
      flagged:stat(sum('flaggedErrors'),recognized.reduce((n,e)=>n+e.mismatches.length,0))} : {}),
    structure:stat(sum('structure'),entries.length),
    simpleStructure:stat(simple.filter(e=>e.structure).length,simple.length,real ? 0.98 : undefined),
    alignment:stat(sum('aligned'),sum('cells')),
    candidateRecall:stat(sum('recalled'),sum('expectedFormulas'),0.90),
    highPrecision:stat(sum('highCorrect'),sum('high'),0.98),
    exactFormula:stat(sum('verifiedFormulas'),sum('expectedFormulas')),
    calculation:stat(sum('calculations'),sum('expectedFormulas'),0.99),
    attempted:stat(sum('attempted'),sum('plannedChanges')),
    behavior:stat(sum('perturbations'),sum('plannedChanges'),0.99),
    conflictRecall:stat(sum('conflictHits'),sum('expectedConflicts')),
    conflictPrecision:stat(sum('conflictHits'),sum('conflicts')),
    ambiguity:stat(sum('ambiguityProtected'),sum('ambiguous')),
    preservation:stat(sum('preserved'),sum('cells'),1),
    readback:stat(sum('opened'),entries.length,1),
    export:stat(sum('exportVerified'),entries.length,1),
    strict:stat(sum('passed'),entries.length),
  }
  return metrics
}
const labels = {
  flagged:'已标记的文字差异', attempted:'扰动已执行',
  ocr:'非空格文字准确率', cleanOCR:'清晰图非空格文字准确率', structure:'结构完全一致', simpleStructure:'简单表结构恢复',
  alignment:'原格中心命中', candidateRecall:'公式候选召回率', highPrecision:'高分自动公式精确率',
  exactFormula:'公式逐格匹配', calculation:'初始计算一致率', behavior:'扰动整轮通过率',
  conflictRecall:'冲突召回率', conflictPrecision:'冲突精确率', ambiguity:'歧义保留待确认',
  preservation:'原文留存', readback:'ExcelJS 回读', export:'导出内容一致', strict:'严格通过',
}
const rate = m => m.rate===null ? '—' : (100*m.rate).toFixed(2)+'%'
export function finalize(report) {
  const {cases,mode} = report
  const real = mode!=='offline fixture'
  report.metrics = summary(cases,real)
  report.passed = cases.length===report.planned && cases.every(e=>e.passed)
  report.totals = Object.fromEntries(['cells','correct','aligned','verifiedFormulas','perturbations','conflicts','exportedFormulas','exportVerified']
    .map(key=>[key,cases.reduce((n,e)=>n+Number(e[key] ?? 0),0)]))
  const md = ['# ReSheetBench · '+mode,'',
    real ? '真实识别。文字按非空单元格原文逐字匹配。' : '已知标签回放，未测 OCR。文字与结构来自样本标签。',
    '','严格通过 '+report.metrics.strict.hit+' / '+report.planned+' 张，种子 '+report.seed+'。每轮扰动须同时命中输入与所有检查结果。',
    '输入与预期结果见各样本的 `-truth.json`。报告中的 99% 扰动通过率为工程目标。',
    '高分精确率只统计确认前自动安装且评分 ≥ 0.95 的公式。计算、扰动在指定冲突或歧义列确认后执行。',
    '原文留存核对 Original 与识别原文。回读使用 ExcelJS。未执行的计划检查不计成功，分母为零时显示 —。',
    '','| 指标 | 通过 / 总数 | 比率 | 目标 | 达标 |','| --- | ---: | ---: | ---: | --- |']
  for (const [key,m] of Object.entries(report.metrics)) md.push(
    `| ${labels[key]} | ${m.hit} / ${m.total} | ${rate(m)} | ${m.target ? 100*m.target+'%' : '—'} | ${m.met===null ? '—' : m.met ? '是' : '否'} |`)
  for (const key of ['scenario','quality']) {
    report[key] = {}
    md.push('', '| '+(key==='scenario'?'场景':'图片质量')+' | 严格通过 | 非空格 OCR | 候选召回 | 计算 | 扰动 | 导出 |','| --- | --- | --- | --- | --- | --- | --- |')
    for (const [name,items] of Object.entries(Object.groupBy(cases,e=>e[key]))) {
      const m = report[key][name] = summary(items,real)
      md.push(`| ${name} | ${m.strict.hit}/${items.length} | ${real ? rate(m.ocr) : '—'} | ${rate(m.candidateRecall)} | ${rate(m.calculation)} | ${rate(m.behavior)} | ${rate(m.export)} |`)
    }
  }
  const failed = cases.filter(e=>!e.passed)
  if (failed.length) {
    md.push('','## 未通过样本（前 30 项）','')
    for (const e of failed.slice(0,30)) md.push('- '+e.name+' · '+e.issues.join(' / ').replace(/[\r\n]+/g,' ').slice(0,240))
  }
  return md.join('\n')+'\n'
}
