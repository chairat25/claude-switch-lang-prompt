// benchmark/token-count.js
// Approximate token counting (gpt-tokenizer) and savings math for the benchmark.
// Not the exact Claude tokenizer — treat results as estimates.

const { encode } = require('gpt-tokenizer');

function countTokens(text) {
  if (!text) return 0;
  return encode(text).length;
}

function computeSavings(beforeTokens, afterTokens) {
  const savedTokens = beforeTokens - afterTokens;
  const savedPercent = beforeTokens === 0 ? 0 : (savedTokens / beforeTokens) * 100;
  return { beforeTokens, afterTokens, savedTokens, savedPercent };
}

module.exports = { countTokens, computeSavings };
