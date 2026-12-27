import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enhance, imageQuality, reconcile } from '../src/resheet/enhance.ts'
import { verifyLocal } from '../src/resheet/hybrid.ts'
import { bitmapNumber, softMinus } from '../src/resheet/ocr-glyphs.ts'
import type { Transcript } from '../src/resheet/local-ocr.ts'
import { changeSheet } from '../src/resheet/calculate.ts'
import { workbookBytes } from '../src/resheet/workbook.ts'
import { newWorkbook } from '../src/exceljs.ts'

const source={type:'screenshot' as const,path:'unit.png',width:120,height:90}
function grid(rows:string[][],ids:string[]=[]):Transcript {
  const edges=(n:number)=>Array.from({length:n+1},(_,i)=>1000*i/n)
  return {rows,headerRow:1,x:edges(rows[0].length),y:edges(rows.length),
    issues:new Map(ids.map(id=>[id,{reason:'uncertain'}]))}
}
const plane={pixels:Buffer.alloc(120*90),width:120,crops:new Map()}

test('Image quality ignores borders, detects faint, tiny and blurred type and leaves original bytes alone',()=>{
  const edges=[0,40,80,120]
  function picture(line:number[]) {
    const pixels=Buffer.alloc(120*40,255)
    for(let y=0;y<40;y++) for(let x=0;x<120;x++) {
      if (y===0 || y===39 || x%40===0) pixels[y*120+x]=0
      else if (y>=4 && y<36) pixels[y*120+x]=line[x%40-12] ?? 255
    }
    return pixels
  }
  assert.equal(imageQuality(picture([]),120,edges,[0,40]),undefined)
  assert.equal(imageQuality(picture([0,0,0]),120,edges,[0,40]),undefined)
  assert.equal(imageQuality(picture([0,0,0]),120,edges,[0,22]),'small')
  const faint=picture([195,195,195])
  assert.equal(imageQuality(faint,120,edges,[0,40]),'faint')
  assert.ok(enhance(faint,120,'faint')[1212]<195)
  const soft=picture([180,90,50,90,180]),copy=Buffer.from(soft)
  assert.equal(imageQuality(soft,120,edges,[0,40]),'blur')
  assert.ok(enhance(soft,120,'blur')[1214]<50)
  assert.deepEqual(soft,copy)
})

test('Enhanced evidence cannot replace competing numeric readings, SKU codes or truncated values',()=>{
  const base=grid([['SKU','总价','数量'],['S50','52','1囗囗'],['A','12S','20']],['A2','B2','C2','B3'])
  const alt=grid([['SKU','总价','数量'],['550','5542','1'],['A','125','20']])
  const page=reconcile(base,alt,'blur',plane)
  assert.deepEqual(page.rows[1],['S50','52','1囗囗'])
  for (const id of ['A2','B2','C2']) assert.ok(page.issues.has(id))
  assert.equal(page.issues.get('B2')?.enhanced,'5542')
  assert.equal(page.rows[2][1],'125')
  assert.equal(page.evidence?.get('B3')?.native,'12S')
  assert.equal(page.issues.has('B3'),false)
})

test('Enhanced numbers cannot erase notes, competing readings or an ID warning',()=>{
  const base=grid([['编号','总价','数量'],['101','待付款','10']],['A2'])
  const alt=grid([['编号','总价','数量'],['101','100','16']],['C2'])
  const page=reconcile(base,alt,'blur',plane)
  assert.deepEqual(page.rows[1],['101','待付款','10'])
  for (const id of ['A2','B2','C2']) assert.ok(page.issues.has(id))
})

test('An extra dot needs a midline stroke and a tiny zero requires a closed outline',()=>{
  const width=20,height=10
  const crop={width,height,left:0,top:0,index:0,background:255}
  const pixels=Buffer.alloc(width*height,255)
  for(let y=0;y<height;y++) {
    pixels[y*width]=0
    for (let x=7;x<13;x++) if ((y===0 || y===9)!==(x===7 || x===12)) pixels[y*width+x]=0
  }
  assert.equal(bitmapNumber(pixels,width,crop,'1囗'),'10')
  assert.equal(bitmapNumber(pixels,width,crop,'1囗囗'),undefined)
  pixels[5*width+7]=255
  assert.equal(bitmapNumber(pixels,width,crop,'1囗'),undefined)
  pixels.fill(255)
  pixels.fill(130,5*width,5*width+5)
  assert.equal(softMinus(pixels,width,crop,'.12.34%'),'-12.34%')
  assert.equal(softMinus(pixels,width,crop,'.12'),undefined)
  pixels.fill(255)
  pixels.fill(130,9*width,9*width+5)
  assert.equal(softMinus(pixels,width,crop,'.12.34%'),undefined)
})

test('Hybrid spends the crop budget on the conflict and its suspect input before unrelated issues',async()=>{
  const page=grid([['商品','单价','数量','总价'],['A','100','20','2000'],['B','200','30','6000'],
    ['C','150','40','6500'],['D','300','10','3000']],['A1','A2','A3','A4','A5','C4','B3'])
  page.quality='blur'
  const {sheet}=await verifyLocal(page,source,'rank',true,async cells=>{
    assert.deepEqual(cells.slice(0,2).map(c=>c.address),['D4','C4'])
    assert.equal(cells.length,5)
    return {values:cells.map(c=>c.rawText)}
  })
  assert.equal(sheet.recognition?.deferred,3)
  assert.equal(sheet.recognition?.enhancedPages,1)
  assert.equal(sheet.warnings.length,3)
  assert.equal(sheet.cells.find(c=>c.address==='D4')?.value,6500)
  const tiny=await verifyLocal(grid([['X','Y']],['A1']),source,'tiny',false,async()=>assert.fail('quarter budget is zero'))
  assert.equal(tiny.sheet.recognition?.deferred,1)
  assert.equal(tiny.sheet.warnings.length,1)
})

test('Enhancement is local, keeps blank cells empty and records literal choices separately from vision',async()=>{
  const base=grid([['项目','收入'],['A','50'],['B','']],['B2'])
  const other=grid([['项目','收入'],['A','=1+2'],['B','999']])
  const page=reconcile(base,other,'small',plane)
  assert.equal(page.rows[2][1],'')
  const {sheet}=await verifyLocal(page,source,'evidence',false,async()=>({values:['51']}))
  const confirmed=changeSheet(sheet,[{address:'B2',action:'enhanced'}])
  assert.equal(confirmed.cells[3].value,'=1+2')
  assert.equal(confirmed.cells[3].formula,undefined)
  assert.equal(sheet.cells[3].value,50)
  assert.equal(changeSheet(sheet,[{address:'B2',action:'review'}]).cells[3].value,51)
  const book=newWorkbook()
  await book.xlsx.load(await workbookBytes(confirmed))
  assert.equal(book.getWorksheet('Original')!.getCell('B2').value,'50')
  assert.equal(book.getWorksheet('OCR')!.getCell('D2').value,'51')
  assert.equal(book.getWorksheet('OCR')!.getCell('I2').value,'=1+2')
  assert.equal(book.getWorksheet('ReSheet')!.getCell('B2').formula,undefined)
})
