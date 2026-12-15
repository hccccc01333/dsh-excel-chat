import { Context } from '@deepseek-ai/cordis'
import { mountTools } from './host-runtime.ts'
import * as plugin from '../src/index.ts'
import { executeOne } from './execute-one.ts'

const ctx = new Context()
await mountTools(ctx)
await ctx.plugin(plugin)

const schema = ctx.tools.getAll().find((entry) => entry.name === 'excel_validate_formulas')
if (!schema) {
  throw new Error('excel_validate_formulas is not registered')
}
console.log('schema registered:', schema.name)

const result = await executeOne(ctx, 'vera-p0-1', 'excel_validate_formulas', {
  cells: {
    D2: '=B2-C2',
    D3: '=B3-C3',
    D4: '=B4-C3',
    D5: '=B5-C5',
  },
})

console.log('isError:', result.isError)
console.log(JSON.stringify(result.value, null, 2))
await ctx.fiber.dispose()
