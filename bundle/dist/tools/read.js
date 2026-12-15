import { defineTool } from '@deepseek-ai/dsh-tools';
import { readWorkbookDetail } from '../read.js';
import { profileWorkbook } from '../profile.js';
import { buildWorkbookSemanticProfile } from '../semantic.js';
import { buildWorkbookPreview } from '../preview.js';
import { findInWorkbook } from '../find.js';
export function registerReadTools(ctx) {
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'excel_read',
        description: 'Precisely read cells from an .xlsx file: values, formulas, value types, number formats, font/fill/alignment, merged ranges, and data validation. Use before editing to inspect the exact cell state. For large sheets, run excel_profile first, then read page by page with range + maxRows (e.g. range "A1:E101" maxRows 100, then "A102:E201" maxRows 100).',
        parameters: {
            path: {
                type: 'string',
                required: true,
                description: 'Absolute path to an .xlsx file.',
            },
            sheet: {
                type: 'string',
                description: 'Restrict to one sheet (default all sheets).',
            },
            range: {
                type: 'string',
                description: 'A1 range on the selected sheet, e.g. "A1:D20".',
            },
            cells: {
                type: 'array',
                items: { type: 'string' },
                description: 'Exact cell ids to read, e.g. ["A1","D4"].',
            },
            maxRows: {
                type: 'number',
                description: 'Cap the number of rows read (the result marks truncated). Combine with a range start row for paging through large sheets.',
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        },
        async execute(args) {
            const cells = Array.isArray(args.cells) ? args.cells.map((cell) => String(cell)) : undefined;
            const sheets = await readWorkbookDetail(args.path, {
                sheet: typeof args.sheet === 'string' ? args.sheet : undefined,
                range: typeof args.range === 'string' ? args.range : undefined,
                cells,
                maxRows: typeof args.maxRows === 'number' && args.maxRows > 0 ? args.maxRows : undefined,
            });
            // dsh requires lossless JSON: strip optional undefined fields explicitly.
            return JSON.parse(JSON.stringify({ path: args.path, sheets }));
        },
    })), 'tool:excel_read');
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'excel_profile',
        description: 'Compact structural digest of an .xlsx file: per-sheet dimensions, detected header row, formula-cell count, and per-column dtype/missing/unique counts, numeric min/max/mean, date range, top values, and samples, plus the range to read first. Use this before excel_read on large or unfamiliar files so the conversation does not dump whole sheets.',
        parameters: {
            path: {
                type: 'string',
                required: true,
                description: 'Absolute path to an .xlsx file.',
            },
            sheet: {
                type: 'string',
                description: 'Restrict to one sheet (default all sheets).',
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        },
        async execute(args) {
            return await profileWorkbook(args.path, typeof args.sheet === 'string' ? args.sheet : undefined);
        },
    })), 'tool:excel_profile');
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'excel_semantic_profile',
        description: 'Workbook semantic layer: classify every column as time / measure / dimension / id, derive each sheet grain and formula-based metrics, and find cross-sheet join keys. Use before analysis tasks ("按区域汇总金额", "哪个地区利润下降最严重") so the agent knows which columns are dimensions/measures instead of guessing.',
        parameters: {
            path: {
                type: 'string',
                required: true,
                description: 'Absolute path to an .xlsx file.',
            },
            sheet: {
                type: 'string',
                description: 'Restrict to one sheet (default all sheets).',
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        },
        async execute(args) {
            return await buildWorkbookSemanticProfile(args.path, typeof args.sheet === 'string' ? args.sheet : undefined);
        },
    })), 'tool:excel_semantic_profile');
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'excel_preview',
        description: 'Human-facing table preview: render the requested sheet/range as a Markdown table (embed it in your reply so the user sees the data inline) and write an HTML preview file next to the workbook. Call when the user asks to 看看/展示/预览 the table or wants to see what a sheet looks like before deciding next steps.',
        parameters: {
            path: {
                type: 'string',
                required: true,
                description: 'Absolute path to an .xlsx file.',
            },
            sheet: {
                type: 'string',
                description: 'Sheet name (default first sheet).',
            },
            range: {
                type: 'string',
                description: 'A1 range to preview, e.g. "A1:F20".',
            },
            maxRows: {
                type: 'number',
                description: 'Cap preview rows (default 20).',
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        },
        async execute(args) {
            return await buildWorkbookPreview(args.path, {
                sheet: typeof args.sheet === 'string' ? args.sheet : undefined,
                range: typeof args.range === 'string' ? args.range : undefined,
                maxRows: typeof args.maxRows === 'number' && args.maxRows > 0 ? args.maxRows : undefined,
            });
        },
    })), 'tool:excel_preview');
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'excel_find',
        description: 'Find text or formulas across every sheet of an .xlsx file (or one named sheet). Supports literal, whole-cell and regex matching, optional case sensitivity, and returns sheet-qualified cell ids ready for excel_read / excel_operate. Use this instead of reading whole sheets when the user asks where a value, name or error appears.',
        parameters: {
            path: {
                type: 'string',
                required: true,
                description: 'Absolute path to an .xlsx file.',
            },
            query: {
                type: 'string',
                required: true,
                description: 'Text to find, or a regular expression when mode="regex".',
            },
            sheet: {
                type: 'string',
                description: 'Restrict the search to one sheet (default all sheets).',
            },
            mode: {
                type: 'string',
                enum: ['contains', 'whole', 'regex'],
                description: 'Matching mode: substring (default), whole cell, or regular expression.',
            },
            caseSensitive: {
                type: 'boolean',
                description: 'Case-sensitive matching (default false).',
            },
            inValues: {
                type: 'boolean',
                description: 'Search cached cell values (default true).',
            },
            inFormulas: {
                type: 'boolean',
                description: 'Search formula text (default true).',
            },
            maxResults: {
                type: 'number',
                description: 'Cap returned matches (default 100); the result reports totalMatches and truncation.',
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
        },
        async execute(args) {
            const result = await findInWorkbook(String(args.path), {
                query: String(args.query ?? ''),
                sheet: typeof args.sheet === 'string' ? args.sheet : undefined,
                mode: ['contains', 'whole', 'regex'].includes(String(args.mode))
                    ? args.mode
                    : undefined,
                caseSensitive: typeof args.caseSensitive === 'boolean' ? args.caseSensitive : undefined,
                inValues: typeof args.inValues === 'boolean' ? args.inValues : undefined,
                inFormulas: typeof args.inFormulas === 'boolean' ? args.inFormulas : undefined,
                maxResults: typeof args.maxResults === 'number' ? args.maxResults : undefined,
            });
            return JSON.parse(JSON.stringify(result));
        },
    })), 'tool:excel_find');
}
