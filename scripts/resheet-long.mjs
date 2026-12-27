import { createRequire } from 'node:module'
import { resolve } from 'node:path'

// One tall image, including real duplicate rows, text IDs, percentages and a
// final total. Generate the oracle from the inputs, independently of ReSheet.
export async function longCase(runtime, stitch = false) {
  const sharp = createRequire(resolve(runtime, 'package.json'))('sharp')
  const rows = [['编号','单价','销量','销售额','单位成本','总成本','利润','利润率']]
  const truth = {}
  const inputs = []
  const pct = value => (100*value).toFixed(2)+'%'
  const last = stitch ? 19 : 129
  const end = last + 1
  for (let r=2; r<=last; r++) {
    const i = r === (stitch ? 5 : 66) ? r-1 : r
    const p = 60 + i*17%83, q = 11 + i*37%79, c = 20 + i*13%37
    inputs.push({p,q,c})
    rows.push(['P'+String(i-1).padStart(3,'0'),p,q,p*q,c,c*q,(p-c)*q,pct((p-c)/p)].map(String))
    truth['D'+r] = { formula:'B'+r+'*C'+r, result:p*q }
    truth['F'+r] = { formula:'C'+r+'*E'+r, result:c*q }
    truth['G'+r] = { formula:'D'+r+'-F'+r, result:(p-c)*q }
    truth['H'+r] = { formula:'G'+r+'/D'+r, result:(p-c)/p }
  }
  function totals() {
    const sum = f => inputs.reduce((n,row)=>n+f(row),0)
    const qty = sum(t=>t.q), revenue = sum(t=>t.p*t.q), cost = sum(t=>t.c*t.q)
    return { ['C'+end]:qty, ['D'+end]:revenue, ['F'+end]:cost, ['G'+end]:revenue-cost, ['H'+end]:(revenue-cost)/revenue }
  }
  const total = totals()
  rows.push(['合计','',total['C'+end],total['D'+end],'',total['F'+end],total['G'+end],pct(total['H'+end])].map(String))
  for (const [addr,result] of Object.entries(total)) {
    const c = addr[0]
    truth[addr] = { formula:c==='H'?'G'+end+'/D'+end:'SUM('+c+'2:'+c+last+')', result }
  }
  const changes = (stitch ? [2,5,9,11,12,19] : [2,26,27,65,66,129]).map(r=>{
    const t = inputs[r-2]
    t.q += 3
    const results = { ...totals(), ['G'+r]:(t.p-t.c)*t.q }
    return { input:'C'+r,newInput:t.q,results,target:'G'+end,expected:results['G'+end] }
  })
  const cw=112, rh=32, left=8, top=8, width=cw*8+2*left, height=rh*rows.length+2*top
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="white"/>`]
  rows.forEach((row,r)=>row.forEach((text,c)=>{
    const x=left+cw*c, y=top+rh*r
    const fill=!r?'#155347':r===rows.length-1?'#d6e8eb':r%2?'#fff':'#f6f8fb'
    svg.push(`<rect x="${x}" y="${y}" width="${cw}" height="${rh}" fill="${fill}" stroke="#91a5b5" stroke-width="2"/>
      <text x="${x+cw/2}" y="${y+22}" fill="${r?'#11243b':'white'}" text-anchor="middle" font-size="17" font-family="Microsoft YaHei, sans-serif">${text}</text>`)
  }))
  const bytes=await sharp(Buffer.from(svg.join('')+'</svg>')).png().toBuffer()
  const edges=(n,offset,step,size)=>Array.from({length:n+1},(_,i)=>(offset+i*step)*1000/size)
  const test = {name:stitch?'stitch':'long',rows,truth,changes,headerRow:1,mergedRanges:[],cw,rh,left,top,width,height,bytes,
    x:edges(8,left,cw,width),y:edges(rows.length,top,rh,height)}
  if (stitch) {
    // Two screenshots with a frozen header. Data rows 9–11 appear in both.
    const strip = (top,height) => sharp(bytes).extract({left:0,top,width,height}).png().toBuffer()
    const header = await strip(0,top+rh)
    test.pages = []
    for (const [from,to] of [[2,11],[9,20]]) {
      const rowsHere = [rows[0],...rows.slice(from-1,to)]
      const height = rowsHere.length*rh+2*top
      const input = await strip(top+(from-1)*rh,(to-from+1)*rh+2)
      const png = await sharp({ create:{ width,height,channels:3,background:'white' } })
        .composite([{input:header,top:0,left:0},{input,top:top+rh,left:0}]).png().toBuffer()
      test.pages.push({ rows:rowsHere, width,height,headerRow:1,mergedRanges:[],bytes:png,
        x:test.x,y:edges(rowsHere.length,top,rh,height) })
    }
  }
  return test
}
