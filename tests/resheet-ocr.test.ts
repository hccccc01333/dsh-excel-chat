import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isolated, numericReading } from '../src/resheet/ocr-glyphs.ts'
import { singleLetterColumn } from '../src/resheet/local-ocr.ts'
import { verifyLocal } from '../src/resheet/hybrid.ts'
import { workbookBytes } from '../src/resheet/workbook.ts'
import { newWorkbook } from '../src/exceljs.ts'

// The OCR decisions can be tested without Windows or fonts. Each bitmap
// uses a 14px baseline. Identical tokens with different strokes must yield
// different decisions.
const five = ['#######','#######','#......','#......','#......','#......','######.','.....##',
  '......#','......#','......#','......#','.....##','######.']
const letter = ['..###..','.#####.','##...##','#......','#......','##.....','.####..','...###.',
  '.....##','......#','......#','##...##','.#####.','..###..']
const oval = ['.#####.',...Array(12).fill('#.....#'),'.#####.']
const open = ['.#####.',...Array(12).fill('#......'),'.#####.']
const line = (width:number,y:number,h=1)=>Array.from({length:14},(_,i)=>
  (i>=y && i<y+h ? '#' : '.').repeat(width))
const dash=line(5,8)
const dot=line(2,12,2)

function sample(...symbols:string[][]) {
  const rows=five.map((_,i)=>symbols.map(s=>s[i]).join('..'))
  const image=Uint8Array.from(rows.join(''),v=>v==='#'?0:255)
  const width=rows[0].length
  const crop={index:0,background:255,left:0,top:0,width,height:rows.length}
  return {
    read:(a:string,b=a,repeated?:string)=>numericReading(image,width,crop,a,b,repeated),
    one:()=>isolated(image,width,crop),
  }
}

test('Letter outlier checks require a stable column pattern',()=>{
  assert.equal(singleLetterColumn(['A','8','C','D','E','']),true)
  assert.equal(singleLetterColumn(['A','8','C','D']),false)
  assert.equal(singleLetterColumn(['A','8','C','D','5']),false)
  assert.equal(singleLetterColumn(['A1','B2','C3','D4','E5']),false)
})

test('Local OCR requires a 5-shaped stroke and agreement on the rest of the number',()=>{
  const digits=sample(five,oval)
  assert.equal(digits.read('S0'),'50')
  assert.equal(digits.read('50','S0'),'50')
  assert.equal(digits.read('S0','51'),undefined)
  assert.equal(digits.read('S0',''),undefined)
  assert.equal(digits.read('S0','S0B'),undefined)
  assert.equal(sample(letter,oval).read('S0'),undefined)
  assert.equal(sample(oval,five).read('0S'),undefined) // preserve a leading-zero code
})

test('Local OCR requires pixel evidence for a sign, an oval and a missing percent decimal',()=>{
  assert.equal(sample(dash,five,oval).read('一50'),'-50')
  assert.equal(sample(line(15,8),five,oval).read('一50'),undefined)
  assert.equal(sample(line(5,13),five,oval).read('一50'),undefined)
  assert.equal(sample(five,oval).read('一50'),undefined)
  assert.equal(sample(five,oval).read('5C','50'),'50')
  assert.equal(sample(five,oval).read('5C'),undefined)
  assert.equal(sample(five,open).read('5C','50'),undefined)
  assert.equal(sample(five,oval,dot,oval,five,oval).read('5005%','50.05%'),'50.05%')
  assert.equal(sample(five,oval,oval,five,oval).read('5005%'),undefined)
  assert.equal(sample(dash,five,oval,dot,oval,five,oval).read('一S005%','-50.05%'),'-50.05%')
})

test('Only a single visible glyph can use the isolated pass, with a separately verified sign',()=>{
  assert.ok(sample(letter).one())
  assert.equal(sample(five,oval).one(),undefined)
  const negative=sample(dash,five)
  assert.equal(negative.one()?.left,7)
  assert.equal(negative.read('','','5'),'-5')
  assert.equal(negative.read('','','A'),undefined)
  assert.equal(negative.read('一7','','5'),undefined)
  assert.equal(sample(line(5,13),five).one(),undefined)
})

test('Supplementary local readings survive hybrid review and Excel export as literal evidence',async()=>{
  const evidence = new Map([['A2',{reason:'single',native:'',alternative:'',supplement:'E'}],
    ['B2',{reason:'shape',native:'S0',alternative:'50',supplement:'50'}]])
  const grid = { rows:[['SKU','售价'],['E','50'],['S50','60']],headerRow:1,
    x:[0,500,1000],y:[0,333,666,1000],issues:new Map(),evidence }
  const {sheet}=await verifyLocal(grid,{type:'screenshot',path:'test.png',width:200,height:120},
    'test',true,async()=>assert.fail('clean readings should stay local'))
  assert.equal(sheet.recognition?.reviewed,0)
  const book=newWorkbook()
  await book.xlsx.load(await workbookBytes(sheet))
  assert.equal(book.getWorksheet('Original')!.getCell('A3').value,'S50')
  assert.equal(book.getWorksheet('ReSheet')!.getCell('B2').value,50)
  const ocr=book.getWorksheet('OCR')!
  assert.equal(ocr.getCell('G2').value,'')
  assert.equal(ocr.getCell('H2').value,'E')
  assert.equal(ocr.getCell('G3').value,'S0')
  assert.equal(ocr.getCell('H3').value,'50')
})
