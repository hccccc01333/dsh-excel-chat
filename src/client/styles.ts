/**
 * Theme-aware styles for the excel_* toolviews.
 *
 * All colors come from the DSH theme tokens so the cards follow the host's
 * light/dark theme (and its overrides) instead of freezing a light palette into
 * the conversation. The literal values are only fallbacks for hosts that do not
 * publish a token; everything else inherits from the surrounding chat.
 */
export const TOOLVIEW_CSS = `
.dshe {
  color-scheme: light dark;
  --dshe-bg: var(--dsw-alias-bg-layer-1, #ffffff);
  --dshe-bg-subtle: var(--dsw-alias-bg-layer-2, #f6f8fa);
  --dshe-bg-raised: var(--dsw-alias-bg-overlay, var(--dshe-bg));
  --dshe-border: var(--dsw-alias-border-l1, #d0d7de);
  --dshe-border-strong: var(--dsw-alias-border-l2, #afb8c1);
  --dshe-text: var(--dsw-alias-label-primary, #1f2328);
  --dshe-muted: var(--dsw-alias-label-secondary, #656d76);
  --dshe-accent: var(--dsw-alias-brand-primary, #0969da);
  --dshe-success: var(--dsw-alias-state-success-primary, #1a7f37);
  --dshe-warn: var(--dsw-alias-state-warn-primary, #9a6700);
  --dshe-error: var(--dsw-alias-state-error-primary, #cf222e);
  --dshe-radius: 10px;
  --dshe-gap: 10px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
  color: var(--dshe-text);
  container-type: inline-size;
}

.dshe *, .dshe *::before, .dshe *::after { box-sizing: border-box; }
.dshe :where(button, code, a) { font: inherit; }

.dshe :where(button, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--dshe-accent);
  outline-offset: 2px;
}

.dshe-panel {
  background: var(--dshe-bg);
  border: 1px solid var(--dshe-border);
  border-radius: var(--dshe-radius);
  overflow: hidden;
}

.dshe-card { display: block; }
.dshe-card__head {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 8px;
  inline-size: 100%;
  min-block-size: 34px;
  margin: 0;
  padding: 6px 10px;
  border: 0;
  background: var(--dshe-bg-subtle);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.dshe-card__head:hover {
  background: color-mix(in oklab, var(--dshe-bg-subtle) 86%, var(--dshe-accent) 6%);
}
.dshe-card__icon { inline-size: 22px; block-size: 22px; font-size: 12px; }
.dshe-card__icon--success {
  background: color-mix(in oklab, var(--dshe-success) 14%, transparent);
  color: var(--dshe-success);
}
.dshe-card__icon--warn {
  background: color-mix(in oklab, var(--dshe-warn) 14%, transparent);
  color: var(--dshe-warn);
}
.dshe-card__icon--error {
  background: color-mix(in oklab, var(--dshe-error) 14%, transparent);
  color: var(--dshe-error);
}
.dshe-card__title {
  flex: none;
  font-size: 13px;
  font-weight: 650;
  white-space: nowrap;
}
.dshe-card__summary {
  flex: 1 1 auto;
  min-inline-size: 0;
  overflow: hidden;
  color: var(--dshe-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshe-card__badge { flex: none; display: inline-flex; align-items: center; gap: 4px; }
.dshe-card__chevron { flex: none; color: var(--dshe-muted); font-size: 16px; line-height: 1; }
.dshe-card--open .dshe-card__chevron { transform: rotate(90deg); }
.dshe-card__body {
  display: grid;
  gap: 8px;
  max-block-size: min(420px, 68vh);
  padding: 10px 12px;
  border-block-start: 1px solid var(--dshe-border);
  background: var(--dshe-bg);
  overflow: auto;
  overscroll-behavior: contain;
}
.dshe-card__body > :first-child { margin-block-start: 0; }
.dshe-card__body > :last-child { margin-block-end: 0; }

.dshe-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--dshe-border);
  background: var(--dshe-bg-subtle);
}

.dshe-panel__heading { display: flex; align-items: center; gap: 8px; min-width: 0; }

.dshe-icon {
  display: inline-grid;
  place-items: center;
  inline-size: 24px;
  block-size: 24px;
  flex: none;
  border-radius: 7px;
  background: color-mix(in oklab, var(--dshe-accent) 14%, transparent);
  color: var(--dshe-accent);
  font-size: 13px;
  font-weight: 700;
}

.dshe-eyebrow {
  display: block;
  font-size: 10px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--dshe-muted);
}

.dshe-panel__title {
  margin: 0;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.25;
}

.dshe-panel__body { padding: 10px 12px; display: grid; gap: var(--dshe-gap); }
.dshe-panel__body > :first-child { margin-block-start: 0; }
.dshe-panel__body > :last-child { margin-block-end: 0; }

.dshe-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1px solid var(--dshe-border);
  border-radius: 999px;
  background: var(--dshe-bg-subtle);
  color: var(--dshe-muted);
  font-size: 11px;
  white-space: nowrap;
}

.dshe-pill--accent { color: var(--dshe-accent); border-color: color-mix(in oklab, var(--dshe-accent) 35%, var(--dshe-border)); }
.dshe-pill--success { color: var(--dshe-success); border-color: color-mix(in oklab, var(--dshe-success) 35%, var(--dshe-border)); }
.dshe-pill--warn { color: var(--dshe-warn); border-color: color-mix(in oklab, var(--dshe-warn) 35%, var(--dshe-border)); }
.dshe-pill--error { color: var(--dshe-error); border-color: color-mix(in oklab, var(--dshe-error) 35%, var(--dshe-border)); }

.dshe-btn {
  min-block-size: 24px;
  padding: 3px 9px;
  border: 1px solid var(--dshe-border-strong);
  border-radius: 6px;
  background: var(--dshe-bg);
  color: var(--dshe-text);
  cursor: pointer;
  font-size: 11px;
  line-height: 1.4;
}

.dshe-btn:hover { background: var(--dshe-bg-subtle); border-color: var(--dshe-accent); box-shadow: 0 2px 8px rgb(0 0 0 / .12); }
.dshe-btn:active { scale: .97; }
.dshe-btn--primary { background: var(--dshe-accent); border-color: var(--dshe-accent); color: var(--dsw-alias-bg-base, #fff); }
.dshe-btn--primary:hover { filter: brightness(1.08); background: var(--dshe-accent); }
.dshe-btn--quiet { border-color: transparent; color: var(--dshe-muted); }

.dshe-sheets { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.dshe-sheet {
  padding: 7px 9px;
  border: 1px solid var(--dshe-border);
  border-radius: 7px;
  background: var(--dshe-bg-subtle);
  font-size: 12px;
}
.dshe-sheet__name { font-weight: 650; color: var(--dshe-accent); }
.dshe-sheet__meta { color: var(--dshe-muted); }

.dshe-menu { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; counter-reset: none; }
.dshe-menu__item {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  gap: 9px;
  align-items: start;
  padding: 9px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  background: var(--dshe-bg);
}
.dshe-menu__item:hover { border-color: var(--dshe-accent); }
.dshe-menu__num {
  display: inline-grid;
  place-items: center;
  inline-size: 22px;
  block-size: 22px;
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-accent);
  font-size: 11px;
  font-weight: 700;
}
.dshe-menu__title { font-weight: 650; }
.dshe-menu__desc { color: var(--dshe-muted); font-size: 12px; margin: 2px 0 0; }
.dshe-code {
  display: block;
  margin-block-start: 5px;
  padding: 5px 7px;
  border-radius: 5px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-accent);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.dshe-note { margin: 0; color: var(--dshe-muted); font-size: 11px; }

.dshe-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(78px, 1fr)); gap: 7px; margin: 0; }
.dshe-stat {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--dshe-border);
  background: var(--dshe-bg-subtle);
}
.dshe-stat dt { color: var(--dshe-muted); font-size: 10px; }
.dshe-stat dd { margin: 2px 0 0; font-size: 18px; font-weight: 700; line-height: 1; }
.dshe-stat--error dd { color: var(--dshe-error); }
.dshe-stat--warn dd { color: var(--dshe-warn); }
.dshe-stat--success dd { color: var(--dshe-success); }

.dshe-group { border: 1px solid var(--dshe-border); border-radius: 8px; overflow: hidden; }
.dshe-group > summary {
  padding: 7px 9px;
  background: var(--dshe-bg-subtle);
  cursor: pointer;
  font-weight: 650;
  font-size: 12px;
}
.dshe-group[open] > summary { border-bottom: 1px solid var(--dshe-border); }
.dshe-findings { list-style: none; margin: 0; padding: 4px 9px 8px; display: grid; gap: 6px; }
.dshe-finding { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 7px; align-items: baseline; font-size: 12px; }
.dshe-sev {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid currentColor;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}
.dshe-sev--alert { color: var(--dshe-error); }
.dshe-sev--warn { color: var(--dshe-warn); }
.dshe-sev--info { color: var(--dshe-accent); }
.dshe-empty { color: var(--dshe-muted); font-size: 12px; margin: 0; }

.dshe-actions { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
.dshe-action {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border: 1px solid var(--dshe-border);
  border-radius: 7px;
  font-size: 12px;
}
.dshe-action__label { min-width: 0; overflow-wrap: anywhere; }

/* The receipt is a sibling live region, never a child of the button: button
   contents are presentational to screen readers. Opacity keeps it announced. */
.dshe-use { position: relative; display: inline-flex; flex: none; }
.dshe-use__tip {
  position: absolute;
  inset-inline-end: 0;
  inset-block-start: calc(100% + 3px);
  z-index: 1;
  padding: 2px 6px;
  border: 1px solid var(--dshe-border);
  border-radius: 5px;
  background: var(--dsw-alias-bg-overlay, var(--dshe-bg));
  color: var(--dshe-success);
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}
.dshe-use__tip[data-visible] { opacity: 1; }

.dshe-flow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dshe-flow__arrow { color: var(--dshe-muted); font-size: 16px; }
.dshe-flow__box {
  display: grid;
  gap: 2px;
  padding: 7px 11px;
  min-width: 92px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  background: var(--dshe-bg-subtle);
}
.dshe-flow__box strong { font-size: 17px; line-height: 1; }
.dshe-flow__label { color: var(--dshe-muted); font-size: 10px; }

.dshe-table-wrap {
  overflow: auto;
  max-inline-size: 100%;
  max-block-size: 320px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  container-type: inline-size;
}
.dshe-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12px; }
.dshe-table thead th {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  background: var(--dshe-bg-subtle);
  text-align: left;
  font-weight: 650;
  padding: 7px 9px;
  border-bottom: 1px solid var(--dshe-border);
  white-space: nowrap;
}
.dshe-table tbody th, .dshe-table td { padding: 6px 9px; border-bottom: 1px solid var(--dshe-border); vertical-align: top; }
.dshe-table tbody tr:last-child > * { border-bottom: 0; }
.dshe-table tbody th { font-weight: 600; white-space: nowrap; }
.dshe-old { color: var(--dshe-error); text-decoration: line-through; }
.dshe-new { color: var(--dshe-success); font-weight: 600; }
.dshe-kind { color: var(--dshe-muted); font-size: 10px; margin-inline-start: 5px; }
.dshe-file { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--dshe-muted); }
.dshe-file button { padding: 0; border: 0; background: none; color: var(--dshe-accent); cursor: pointer; text-decoration: underline; }
.dshe-steps { margin: 0; padding-inline-start: 18px; display: grid; gap: 3px; font-size: 12px; color: var(--dshe-muted); }

.dshe-status {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-muted);
  font-size: 11px;
}
.dshe-status--success { color: var(--dshe-success); border-color: color-mix(in oklab, var(--dshe-success) 35%, var(--dshe-border)); }
.dshe-status--error { color: var(--dshe-error); border-color: color-mix(in oklab, var(--dshe-error) 35%, var(--dshe-border)); }
.dshe-status--warn { color: var(--dshe-warn); border-color: color-mix(in oklab, var(--dshe-warn) 35%, var(--dshe-border)); }

.dshe-fallback { margin: 0; overflow: auto; white-space: pre-wrap; font-size: 12px; max-block-size: 480px; }
.dshe-kv { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; margin: 0; font-size: 12px; }
.dshe-kv dt { color: var(--dshe-muted); font-weight: 650; }
.dshe-kv dd { margin: 0; overflow-wrap: anywhere; }

.dshe-grid-shell { display: grid; gap: 6px; }
.dshe-grid-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.dshe-sheet-tabs { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.dshe-sheet-tab {
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 3px 10px;
  background: transparent;
  color: var(--dshe-muted);
  font: inherit;
  cursor: pointer;
}
.dshe-sheet-tab:hover { background: var(--dshe-bg-subtle); color: var(--dshe-text); }
.dshe-sheet-tab--active {
  border-color: var(--dshe-border);
  background: var(--dshe-bg-raised);
  color: var(--dshe-text);
  font-weight: 650;
}
.dshe-grid-frame {
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  overflow: hidden;
  /* The library paints its cells on a canvas from its own (light) palette.
     Keep that document surface in one scheme instead of letting it inherit a
     dark text color over a light canvas. The surrounding chrome still follows
     the host theme. */
  color-scheme: light;
  min-block-size: 300px;
  background: var(--dshe-bg);
}
.dshe-grid-frame--inline { min-block-size: 320px; }
.dshe-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 8px;
  padding: 12px;
  background: var(--dsw-alias-bg-base, #fff);
}
.dshe-overlay .dshe-grid-frame { min-block-size: 0; }

.dshe-section { display: grid; gap: 6px; }
.dshe-section + .dshe-section {
  padding-block-start: 8px;
  border-block-start: 1px solid var(--dshe-border);
}
.dshe-section__head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-inline-size: 0; }
.dshe-section__title { font-size: 12px; font-weight: 650; }
.dshe-roles { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 5px; }
.dshe-role {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-inline-size: 100%;
  padding: 3px 7px;
  border: 1px solid var(--dshe-border);
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  font-size: 11px;
  line-height: 1.35;
}
.dshe-role__badge {
  padding: 1px 5px;
  border-radius: 4px;
  background: color-mix(in oklab, var(--dshe-muted) 14%, transparent);
  color: var(--dshe-muted);
  font-size: 10px;
  white-space: nowrap;
}
.dshe-role--time .dshe-role__badge,
.dshe-role--dimension .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-accent) 14%, transparent);
  color: var(--dshe-accent);
}
.dshe-role--measure .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-success) 14%, transparent);
  color: var(--dshe-success);
}
.dshe-role--id .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-warn) 14%, transparent);
  color: var(--dshe-warn);
}
.dshe-role__name { font-weight: 650; overflow-wrap: anywhere; }
.dshe-role__meta { color: var(--dshe-muted); white-space: nowrap; }
.dshe-derived { display: grid; gap: 4px; }
.dshe-join-key { max-inline-size: 100%; overflow-wrap: anywhere; }
.dshe-issues { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; font-size: 12px; }
.dshe-issue { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
.dshe-issue--error { color: var(--dshe-error); }
.dshe-trace-origin { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; }
.dshe-trace-formula { color: var(--dshe-success); font-size: 11px; overflow-wrap: anywhere; }
.dshe-trace-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.dshe-trace-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.2fr);
  gap: 6px;
  align-items: baseline;
  padding-block-end: 4px;
  border-block-end: 1px dashed var(--dshe-border);
  font-size: 11px;
}
.dshe-trace-row:last-child { border-block-end: 0; padding-block-end: 0; }
.dshe-trace-value { color: var(--dshe-muted); overflow-wrap: anywhere; }

@container (max-width: 520px) {
  .dshe-menu__item { grid-template-columns: 22px minmax(0, 1fr); }
  .dshe-menu__item > .dshe-use { grid-column: 2; justify-self: start; }
  .dshe-panel__head { flex-wrap: wrap; }
  .dshe-card__body { padding: 8px 9px; }
  .dshe-trace-row { grid-template-columns: minmax(0, 1fr) auto; }
  .dshe-trace-value { grid-column: 1 / -1; }
}

@media (prefers-reduced-motion: no-preference) {
  .dshe-btn { transition: background-color .15s ease, border-color .15s ease, transform .15s ease; }
  .dshe-use__tip { transition: opacity .15s ease; }
  .dshe-card__chevron { transition: transform .15s ease; }
}

@media (forced-colors: active) {
  .dshe-panel, .dshe-sheet, .dshe-menu__item, .dshe-stat, .dshe-group,
  .dshe-action, .dshe-table-wrap, .dshe-status, .dshe-grid-frame, .dshe-role {
    border-color: CanvasText;
  }
  .dshe-code, .dshe-old, .dshe-new, .dshe-sev, .dshe-pill, .dshe-role__badge,
  .dshe-trace-formula, .dshe-card__chevron, .dshe-card__summary { color: CanvasText; }
  .dshe-old { text-decoration: line-through; }
}
`
