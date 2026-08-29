#!/usr/bin/env node
// benchmark/run-benchmark.js
// Runs the output-token benchmark over benchmark/samples.js and writes
// benchmark/RESULTS.md. Prints a summary table to the console.

const fs = require('fs');
const path = require('path');
const samples = require('./samples');
const { countTokens, computeSavings } = require('./token-count');

function pct(n) {
  return `${n.toFixed(1)}%`;
}

function buildRows() {
  return samples.map((s) => {
    const beforeTokens = countTokens(s.before);
    const afterTokens = countTokens(s.after);
    const { savedTokens, savedPercent } = computeSavings(beforeTokens, afterTokens);
    return { id: s.id, category: s.category, beforeTokens, afterTokens, savedTokens, savedPercent };
  });
}

function averageSavedPercent(rows) {
  if (rows.length === 0) return 0;
  return rows.reduce((sum, r) => sum + r.savedPercent, 0) / rows.length;
}

function buildMarkdownReport(rows, avgSavedPercent, timestamp) {
  return [
    '# lang-switch Benchmark Results',
    '',
    `Generated: ${timestamp}`,
    '',
    '> **Estimated** — token counts from `gpt-tokenizer` (approximate, not the exact Claude ' +
      'tokenizer) applied to illustrative before/after Thai response samples in ' +
      '`benchmark/samples.js`. Not measured from live model output.',
    '',
    '| Category | Before (tokens) | After (tokens) | Saved |',
    '|---|---|---|---|',
    ...rows.map((r) => `| ${r.category} | ${r.beforeTokens} | ${r.afterTokens} | ${pct(r.savedPercent)} |`),
    '',
    `**Average saved: ${pct(avgSavedPercent)}**`,
    ''
  ].join('\n');
}

function main() {
  const rows = buildRows();
  const avgSavedPercent = averageSavedPercent(rows);
  const timestamp = new Date().toISOString();

  console.log('lang-switch output token benchmark (estimated, gpt-tokenizer)\n');
  console.table(
    rows.map((r) => ({
      category: r.category,
      'before (tokens)': r.beforeTokens,
      'after (tokens)': r.afterTokens,
      saved: pct(r.savedPercent)
    }))
  );
  console.log(`\nAverage saved: ${pct(avgSavedPercent)}`);

  const outPath = path.join(__dirname, 'RESULTS.md');
  fs.writeFileSync(outPath, buildMarkdownReport(rows, avgSavedPercent, timestamp));
  console.log(`\nWritten to ${path.relative(process.cwd(), outPath)}`);
}

if (require.main === module) {
  main();
}

module.exports = { buildRows, averageSavedPercent, buildMarkdownReport };
