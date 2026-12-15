import { Context } from '@deepseek-ai/cordis'
import { mountTools } from './host-runtime.ts'
import * as plugin from '../src/index.ts'
import { executeOne } from './execute-one.ts'

const ctx = new Context()
await mountTools(ctx)
await ctx.plugin(plugin)

const result = await executeOne(ctx, 'vera-compiler-1', 'excel_compile_formula', {
  ir: {
    operation: 'aggregate',
    metric: 'sales',
    function: 'SUMIFS',
    filters: [{ column: 'channel', value_from: 'A2' }],
  },
  baseCell: 'B2',
  table: { sheet: 'Sales', columns: { sales: 'H', channel: 'C' } },
})

console.log('isError:', result.isError)
console.log(JSON.stringify(result.value, null, 2))
