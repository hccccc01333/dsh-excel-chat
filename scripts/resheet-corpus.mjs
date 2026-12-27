// The workbook and screenshot use the same inputs, formulas and display formats.
// Only the rendered image is passed to a real recognizer. The numeric oracle
// uses arithmetic on the inputs, independent of ReSheet's formula evaluator.
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { newWorkbook } from '../bundle/dist/exceljs.js'

const scenarios = [
  ['sales', '商品 单价 销量 销售额', 'B#*C#', (x,y) => x*y],
  ['payroll', '姓名 底薪 奖金 应发工资', 'B#+C#', (x,y) => x+y],
  ['grades', '学生 成绩'],
  ['household', '项目 支出'],
  ['inventory', '商品 成本单价 数量 总成本', 'B#*C#', (x,y) => x*y],
  ['budget', '部门 目标 实际 完成率', 'C#/B#', (x,y) => y/x],
  ['profit', '商品 销售额 总成本 利润 利润率', 'B#-C#', (x,y) => x-y],
  ['financial', '项目 上期 本期 增长率', '(C#-B#)/B#', (x,y) => (y-x)/x],
  ['merged', '商品 单价 数量 总价', 'B#*C#', (x,y) => x*y],
  ['anomaly', '商品 单价 数量 总价', 'B#*C#', (x,y) => x*y],
]
const summaries = [
  ['平均值','AVERAGE', values => values.reduce((a,b) => a+b,0) / values.length],
  ['最大值','MAX', values => Math.max(...values)],
  ['最小值','MIN', values => Math.min(...values)],
  ['合计','SUM', values => values.reduce((a,b) => a+b,0)],
]
const pct = n => (n*100).toFixed(2)+'%'
const edges = (n,offset,step,size) => Array.from({length:n+1}, (_,i) => (offset+i*step)*1000/size)

export function corpusCase(index, seed = 1, quality = 'clean') {
  const variant = Math.floor(index / scenarios.length)
  const [kind, headings, template, fn] = scenarios[index % scenarios.length]
  const merged = kind === 'merged'
  const ambiguous = kind === 'anomaly' && variant%2 === 1
  const conflict = kind === 'anomaly' && !ambiguous
  const summary = !template && summaries[kind === 'grades' ? variant%3 : 3]
  const header = ambiguous ? ['商品','单价','数量','销量','总价'] : headings.split(' ')
  const rows = merged ? [['商品','单价','订单明细',''],['','','数量','总价']] : [header]
  const headerRow = rows.length
  const count = 4 + variant%5
  const inputs = []
  const truth = {}
  let state = (seed + index*1009)%2147483646 + 1
  const draw = () => (state = state * 16807 % 2147483647)
  const target = i => summary ? 'B'+(count+2) : (ambiguous ? 'E' : 'D')+(headerRow+i+1)
  const results = () => {
    if (summary) return { [target(0)]:summary[2](inputs.map(([x])=>x)) }
    const values = {}
    inputs.forEach(([x,y],i)=>{
      if (conflict && i===2) return
      const result = fn(x,y)
      values[target(i)] = result
      if (kind==='profit') values['E'+(i+2)] = result/x
    })
    return values
  }
  for (let i=0; i<count; i++) {
    const r = headerRow+i+1
    const x = (kind==='grades' ? 60 : kind==='payroll' ? 5500 : 104) + (draw()%5 + i*5)
    const y = 9 + draw()%102
    inputs.push([x,y])
    const line = [String.fromCharCode(65+i),String(x)]
    if (!summary) {
      line.push(String(y))
      if (ambiguous) line.push(String(y))
      const value = fn(x,y)
      const error = conflict && i===2
      line.push(['budget','financial'].includes(kind) ? pct(value) : String(value+(error ? 500 : 0)))
      if (!error) truth[target(i)] = { formula:template.replaceAll('#',String(r)), result:value }
      if (kind==='profit') {
        line.push(pct(value/x))
        truth['E'+r] = { formula:'D'+r+'/B'+r, result:value/x }
      }
    }
    rows.push(line)
  }
  if (summary) {
    const result = results()[target(0)]
    rows.push([summary[0],result.toFixed(2)])
    truth[target(0)] = { formula:summary[1]+'(B2:B'+(count+1)+')', result }
  }
  // Change both operands, the ends of ranges and random interior cells.
  // For MAX/MIN force a different extremum so a frozen constant cannot pass.
  const changes = Array.from({length:5}, (_,trial)=>{
    let i = trial===0 ? 0 : trial===1 ? count-1 : draw()%count
    if (conflict && i===2) i = 1
    const operand = summary ? 0 : trial%2
    const current = inputs[i][operand]
    let newInput = current + (1+draw()%8)*(draw()%2 ? 1 : -1)
    if (summary && ['MAX','MIN'].includes(summary[1])) newInput = results()[target(i)] + (summary[1]==='MAX'?1:-1)
    inputs[i][operand] = newInput
    const expected = results()
    return { input:'BC'[operand]+(headerRow+i+1), newInput, target:target(i), expected:expected[target(i)], results:expected }
  })
  const left = (variant%4)*9, top = (variant%3)*11
  const cw = 134+variant%10*4, rh = 42+variant%4*6
  const width = cw*header.length+left*2, height = rh*rows.length+top*2
  return { name:kind+'-'+(variant+1), kind, variant, rows, truth, changes, headerRow,
    confirmation: ambiguous ? 'E2' : conflict ? 'D2' : undefined, ambiguous,
    conflicts:conflict ? ['D4'] : [], mergedRanges:merged ? ['A1:A2','B1:B2','C1:D1'] : [],
    quality:quality==='mixed' ? ['clean','jpeg','blur'][variant%3] : quality,
    cw,rh,left,top,width,height,x:edges(header.length,left,cw,width),y:edges(rows.length,top,rh,height) }
}

export async function renderCase(runtime, test, dir) {
  const sharp = createRequire(resolve(runtime,'package.json'))('sharp')
  const { width,height,left,top,cw,rh,rows,headerRow,mergedRanges,truth,variant } = test
  const workbook = newWorkbook()
  const sheet = workbook.addWorksheet('Source')
  const accent = ['#175f54','#254c84','#603f71','#424c51'][variant%4]
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="white"/>`]
  rows.forEach((row,r)=>row.forEach((text,c)=>{
    if (!text) return
    const cell = sheet.getCell(r+1,c+1)
    const expected = truth[cell.address]
    const heading = r<headerRow
    cell.value = expected ?? (heading || !c ? text : Number(text))
    if (text.endsWith('%')) cell.numFmt = '0.00%'
    else if (text.includes('.')) cell.numFmt = '0.00'
    // The labels are constants or generated numbers, never external SVG.
    const end = mergedRanges.find(m=>m.startsWith(cell.address+':'))?.split(':')[1] ?? cell.address
    const x=left+c*cw, y=top+r*rh, w=cw*(end.charCodeAt(0)-64-c), h=rh*(Number(end.slice(1))-r)
    const fill = heading ? accent : variant%2 && r%2 ? '#edf2f5' : '#ffffff'
    svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#abb7bf" stroke-width="2"/>
      <text x="${x+w/2}" y="${y+h/2+6}" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="18" fill="${heading?'white':'#132634'}">${text}</text>`)
  }))
  for (const range of mergedRanges) sheet.mergeCells(range)
  await workbook.xlsx.writeFile(join(dir,test.name+'-source.xlsx'))
  const raster = sharp(Buffer.from(svg.join('')+'</svg>'))
  if (test.quality==='blur') raster.blur(1.05)
  test.jpeg = test.quality!=='clean'
  test.bytes = await (test.jpeg ? raster.jpeg({quality:40}) : raster.png()).toBuffer()
}
