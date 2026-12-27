// Independent reference values. Only the rendered image goes to the vision route.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const products = [
  ['海盐曲奇', 36, 37], ['荔枝红茶', 28, 118], ['椰子拿铁', 32, 92],
  ['麦芽饼干', 19, 85], ['白桃乌龙', 22, 143], ['草莓酸奶', 25, 68],
]
const money = n => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const details = products.map(([name, p, q]) => [name, String(p), String(q), money(p*q)])
const title = ['商品','单价','销量','销售额']
const areas = ['华东','','','华南','','']
const sales = [
  ['直营门店', 24580, 18140], ['线上商城', 38210, 28973], ['经销渠道', 16420, 17620],
  ['企业团购', 9650, 5875], ['其他业务', 3670, 3143],
]
function finance([name, revenue, cost]) {
  const profit = revenue - cost
  return [name, money(revenue), money(cost), profit < 0 ? '('+money(profit)+')' : money(profit),
    (profit / revenue * 100).toFixed(2)+'%']
}
const sum = i => sales.reduce((total,row) => total + row[i],0)
function formulas(start, column, expr, values) {
  return Object.fromEntries(values.map((result,i) => [column+(start+i),
    { formula: expr.replaceAll('#', String(start+i)), result }]))
}
const amounts = products.map(([,p,q]) => p*q)

function layouts() {
  const earnings = [...sales, ['合计',sum(1),sum(2)]]
  return [
    // Identical S/5 tokens have different meanings in identifiers and amounts.
    { name:'codes', rows:[['SKU','单价','数量','总价'],
      ['S101','105','50','5250'],['S205','155','10','1550'],
      ['S510','250','25','6250'],['C502','555','12','6660']],
      truth:formulas(2,'D','B#*C#',[5250,1550,6250,6660]), input:'C2',expected:{D2:4200} },
    { name:'tiered', headerRow:2, mergedRanges:['A1:A2','B1:B2','C1:D1'],
      rows:[['商品','单价','本月销售',''],['','','销量','销售额'], ...details],
      truth:formulas(3,'D','B#*C#',amounts), input:'C3', expected:{D3:1440} },
    { name:'regions', mergedRanges:['A2:A4','A5:A7'],
      rows:[['区域',...title], ...details.map((row,i)=>[areas[i],...row])],
      truth:formulas(2,'E','C#*D#',amounts), input:'D2', expected:{E2:1440} },
    { name:'financial', headerRow:2, mergedRanges:['A1:E1'],
      rows:[['渠道损益表（单位：元）','','','',''],['渠道','销售收入','销售成本','毛利','毛利率'], ...earnings.map(finance)],
      truth:{ ...formulas(3,'D','B#-C#',sales.map(([,r,c])=>r-c)),
        ...formulas(3,'E','D#/B#',earnings.map(([,r,c])=>(r-c)/r)),
        ...Object.fromEntries(['B','C','D'].map((col,i)=>[col+'8',{ formula:'SUM('+col+'3:'+col+'7)', result:[sum(1),sum(2),sum(1)-sum(2)][i] }])) },
      input:'C3', newInput:18000, expected:{D3:6580,E3:6580/24580,C8:sum(2)-140,D8:sum(1)-sum(2)+140,E8:(sum(1)-sum(2)+140)/sum(1)} },
    { name:'blur', rows:[title,...details], blurred:true, truth:formulas(2,'D','B#*C#',amounts), input:'C2', expected:{D2:1440} },
    { name:'desktop', rows:[['区域','产品','数量','单价','金额'],['华东','苹果','10','100','1000'],
      ['华东','香蕉','8','200','1600'],['华北','苹果','12','100','1200'],['华南','梨','6','150','900'],
      ['华东','梨','5','150','750'],['华北','香蕉','9','200','1800'],
      // Visible rows 8–10 are empty. They must remain empty, not inferred.
      ...Array.from({length:3},()=>Array(5).fill(''))],
      truth:formulas(2,'E','C#*D#',[1000,1600,1200,900,750,1800]), input:'C2',expected:{E2:4000} },
  ]
}

export async function stressCases(runtime) {
  const sharp = createRequire(resolve(runtime, 'package.json'))('sharp')
  const cases = []
  for (const spec of layouts()) {
    const { rows, name, headerRow=1, mergedRanges=[] } = spec
    const desktop = name === 'desktop'
    const [cw,rh,left,top] = desktop ? [110,24,543,459] : spec.blurred ? [91,28,12,9] : [158,44,24,18]
    const cols = rows[0].length
    const width = desktop ? 1440 : left*2 + cw*cols
    const height = desktop ? 860 : top*2 + rh*rows.length
    let bytes
    if (desktop) {
      bytes = await readFile(new URL('../assets/panel-preview.png', import.meta.url))
      if (createHash('sha256').update(bytes).digest('hex') !== '8792972f85960fad87802f939b5f64129cfee276e0a3c06d8681d2cf69a487d7') {
        throw new Error('Review the changed desktop fixture before sending it')
      }
    } else {
      const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="white"/>`]
      rows.forEach((row,r)=>row.forEach((text,c)=>{
        const a = String.fromCharCode(65+c)+(r+1)
        const range = mergedRanges.find(m=>m.startsWith(a+':'))
        if (!text) return
        const end = range?.split(':')[1] ?? a
        const x=left+cw*c, y=top+rh*r, w=cw*(end.charCodeAt(0)-64-c), h=rh*(Number(end.slice(1))-r)
        const head = r<headerRow
        const fill = head ? '#244b6b' : row[0]==='合计' ? '#d9e7f5' : r%2 ? '#ffffff' : '#f2f6fa'
        const color = head ? 'white' : text.startsWith('(')||text.startsWith('-') ? '#ab2626' : '#172539'
        svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#91a8b8" stroke-width="2"/>
          <text x="${x+w/2}" y="${y+h/2+(spec.blurred?4:6)}" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="${spec.blurred?13:18}" fill="${color}">${text}</text>`)
      }))
      const render = sharp(Buffer.from(svg.join('')+'</svg>'))
      bytes = spec.blurred ? await render.blur(0.72).jpeg({quality:45}).toBuffer() : await render.png().toBuffer()
    }
    const edges = (n,offset,step,size) => Array.from({length:n+1}, (_,i) => (offset+i*step)*1000/size)
    cases.push({ ...spec, bytes, width,height,left,top,cw,rh,headerRow,mergedRanges,
      x:edges(cols,left,cw,width), y:edges(rows.length,top,rh,height),
      changes:[{input:spec.input, newInput:spec.newInput??40, results:spec.expected,
        target:Object.keys(spec.expected).at(-1), expected:Object.values(spec.expected).at(-1)}] })
  }
  return cases
}
