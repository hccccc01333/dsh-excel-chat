import { useMemo } from 'react'
import { at, buildCalculator, simulate, type Metric, type Scenario } from '../resheet/simulation.ts'
import type { SheetIR } from '../resheet/sheet.ts'
import { t } from './locale.ts'

const label = (zh: string, en: string) => t('rsLanguage') === 'en' ? en : zh
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 })
const percent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
function show(metric: Metric, value: number, delta = false) {
  const n = metric.percentage ? value*100 : value
  const formatted = (metric.percentage ? percent : number).format(Math.abs(n))
  const sign = formatted === '0' ? '' : n < 0 ? '−' : delta ? '+' : ''
  return sign + formatted + (metric.percentage ? delta ? label(' 个百分点',' pp') : '%' : '')
}
type Values = Record<string,string>
interface Saved { values: Values; metrics: Metric[]; summary: string }
export interface Trial {
  row?: number
  values: Values
  saved: Saved[]
}
export const initialTrial: Trial = { values: {}, saved: [] }
interface Props {
  sheet: SheetIR
  trial: Trial
  update: (trial: Trial) => void
  busy: boolean
  apply: (scenario: Scenario) => void
}

export function CalculatorView({ sheet, trial, update, busy, apply }: Props) {
  const plan = useMemo(() => buildCalculator(sheet), [sheet])
  const { row, values, saved } = trial
  const single = row !== undefined
  const controls = plan.inputs.map(input => {
    const pct = single && input.percentage
    const base = single ? Number((Number(at(sheet, row, input.index).value) * (pct ? 100 : 1)).toPrecision(15)) : 0
    const value = values[input.column] ?? String(base)
    return { ...input, base, value, suffix: single && !pct ? '' : '%' }
  })
  const change = (column: string, value: string) => update({ ...trial, values: { ...values, [column]: value } })
  if (!plan.inputs.length || !plan.outputs.length) return <div className="rs-review">
    {label('尚未找到可联动的输入和结果。请先在表格里确认明细行公式，或检查识别疑点。', 'Confirm detail formulas and review flagged cells to enable the calculator.')}
  </div>

  const scenario: Scenario = { row, adjustments: [] }
  const titles: string[] = []
  let error = ''
  let preview: ReturnType<typeof simulate> | undefined
  try {
    for (const c of controls) {
      const value = Number(c.value)
      if (!c.value.trim() || !Number.isFinite(value)) throw new Error(c.label + label(' 需要数值',' needs a number'))
      if (value === c.base) continue
      scenario.adjustments.push(single
        ? { column:c.column, value:c.percentage ? value/100 : value }
        : { column:c.column, factor:(100 + value)/100 })
      titles.push(c.label + ' ' + (!single && value > 0 ? '+' : '') + value + c.suffix)
    }
    preview = simulate(sheet,scenario,plan)
  } catch (e) { error = e instanceof Error ? e.message : String(e) }
  const summary = titles.join(' · ')
  const amounts = preview?.metrics ?? []
  const focus = Math.max(0,plan.outputs.findIndex(c => c.field === 'profit'))
  const highlighted = amounts[focus]
  const selected = saved.findIndex(s=>s.summary===summary)
  const comparison = highlighted && selected < 0 ? [...saved,{ values, metrics: amounts, summary }] : saved
  const deltas = comparison.map(item => item.metrics[focus].delta)
  const scale = Math.max(1e-10,...deltas.map(Math.abs))
  const axis = deltas.every(d=>d>=0) ? 0 : deltas.every(d=>d<=0) ? 100 : 50
  const method = {
    value: '', sum:label('合计','Sum'), average:label('平均','Mean'), weighted:label('加权','Weighted'),
  }
  return <section className="rs-sim" aria-label={label('动态计算器','Calculator')}>
    <div className="rs-line rs-scope">
      <label>{label('试算范围','Scope')} <select aria-label={label('试算范围','Scope')} disabled={busy}
        value={row ?? ''} onChange={e=>update({ ...initialTrial, row: Number(e.target.value) || undefined })}>
        <option value="">{label('全部可用明细','All eligible rows')} ({plan.rows.length})</option>
        {plan.rows.map(r=><option value={r} key={r}>{label('第 ','Row ')}{r}{label(' 行','')} · {String(at(sheet,r,0).value ?? '').slice(0,48)}</option>)}
      </select></label>
      <small>{label('仅预览，应用后才会修改表格','Preview only until applied')}</small>
    </div>
    {plan.excluded.length > 0 && <div className="rs-excluded" title={plan.excluded.join(', ')}>
      {label('已跳过缺少可用公式或待核对的行','Excluded rows with missing formulas or unresolved issues')}　
      {plan.excluded.slice(0,12).join(', ')}{plan.excluded.length>12 ? ' … ('+plan.excluded.length+')' : ''}
    </div>}
    <div className="rs-sim-body">
      <div className="rs-controls">
        <div className="rs-line">
          <b>{single ? label('设置数值','Set values') : label('调整幅度','Relative change')}</b>
          <button type="button" disabled={busy || !Object.keys(values).length} onClick={()=>update({ ...trial, values:{} })}>
            {label('重置试算','Reset inputs')}</button>
        </div>
        {controls.map(c=>{
          const extent = single ? Math.max(Math.abs(c.base)*2, 10) : 100
          const min = single ? c.base < 0 ? -extent : 0 : -100
          const step = !single || c.field === 'qty' && Number.isInteger(c.base) ? 1 : 0.01
          const name = c.label + ' ' + c.column + (row ?? '')
          return <div className="rs-control" key={c.column}>
            <label title={name}>{c.label} <small>{c.column}{row}</small></label>
            <input type="range" min={min} max={extent} step={step} value={Number(c.value) || 0} disabled={busy}
              aria-label={name + label(' 滑块',' slider')} aria-valuetext={c.value+c.suffix}
              onChange={e=>change(c.column,e.target.value)} />
            <span><input type="number" step="any" aria-label={name} disabled={busy} value={c.value}
              onFocus={e=>e.currentTarget.select()} onChange={e=>change(c.column,e.target.value)} />{c.suffix}</span>
          </div>
        })}
        {!single && controls.some(c=>c.field === 'qty') && <small>{label('按比例调整，销量保留小数。','Scaled quantities may be fractional.')}</small>}
      </div>
      <div className="rs-outcome" aria-live="polite">
        {error && <div role="alert">{error}</div>}
        {highlighted && <>
          <div className="rs-result"><b>{highlighted.label}</b>
            <strong>{show(highlighted,highlighted.after)}</strong>
            {preview?.changedInputs ? <span>{show(highlighted,highlighted.delta,true)}</span> : null}</div>
          <div className="rs-ledger"><table>
            <thead><tr><th>{label('指标','Metric')}</th><th>{label('当前','Current')}</th>
              <th>{label('试算','Preview')}</th><th>{label('变化','Change')}</th></tr></thead>
            <tbody>{amounts.map(m=><tr key={m.column}>
              <td>{m.label} <small>{method[m.method]}</small></td><td>{show(m,m.before)}</td>
              <td><b>{show(m,m.after)}</b></td><td>{show(m,m.delta,true)}</td>
            </tr>)}</tbody>
          </table></div>
        </>}
      </div>
    </div>
    {saved.length > 0 && <div className="rs-compare">
      <b>{plan.outputs[focus].label} · {label('与当前表格相比','Change vs. sheet')}</b>
      {comparison.map(({ metrics, values: savedValues, summary: name },i)=>{
        const m = metrics[focus]
        const active = i === saved.length
        const width = (axis === 50 ? 50 : 100) * Math.abs(m.delta) / scale
        return <div key={i} className="rs-case">
          {active ? <span>{label('本次试算','Preview')}</span> :
            <button type="button" aria-pressed={selected === i} disabled={busy} title={name} onClick={()=>update({ ...trial, values:savedValues })}>
              {label('方案 ','Plan ')}{i+1} · {name}</button>}
          <div aria-hidden="true">
            <span style={{ left:axis+'%' }} />
            <i style={{ left:(m.delta<0 ? axis-width : axis)+'%', width:width+'%' }} data-loss={m.delta<0}/>
          </div>
          <span>{show(m,m.after)} ({show(m,m.delta,true)})</span>
        </div>
      })}
      <small>{label('点击方案可恢复参数。切换范围、修改表格或关闭卡片会清空对比。','Select a plan to restore it. Changing scope, editing or closing clears comparisons.')}</small>
    </div>}
    <div className="rs-line rs-sim-actions">
      <button type="button" disabled={busy || !preview?.changedInputs || saved.length>=3 || selected>=0}
        onClick={()=>update({ ...trial, saved:[...saved,{ values, metrics:amounts, summary }] })}>
        {label('加入对比','Compare')} ({saved.length}/3)</button>
      {saved.length>0 && <button type="button" disabled={busy} onClick={()=>update({ ...trial, saved:[] })}>{label('清空对比','Clear')}</button>}
      <button type="button" className="rs-save" disabled={busy || !preview?.changedInputs} onClick={()=>apply(scenario)}>
        {label('应用到表格','Apply to sheet')}{preview?.changedInputs ? ' ('+preview.changedInputs+label(' 格)',' cells)') : ''}</button>
    </div>
  </section>
}
