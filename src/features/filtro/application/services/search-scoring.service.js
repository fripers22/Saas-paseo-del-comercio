const FIELD_WEIGHT = {
  name: 3,
  description: 1.5,
  category: 1,
  store: 2
};

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function levenshteinSimilarity(sourceText, targetText) {
  const source = String(sourceText || '').toLowerCase();
  const target = String(targetText || '').toLowerCase();

  if (source === target) return 1;
  if (!source.length) return target.length ? 0 : 1;
  if (!target.length) return 0;

  const matrix = Array(source.length + 1).fill(null).map(() => Array(target.length + 1).fill(0));

  for (let row = 0; row <= source.length; row += 1) matrix[row][0] = row;
  for (let column = 0; column <= target.length; column += 1) matrix[0][column] = column;

  for (let row = 1; row <= source.length; row += 1) {
    for (let column = 1; column <= target.length; column += 1) {
      const cost = source[row - 1] === target[column - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost
      );
    }
  }

  const distance = matrix[source.length][target.length];
  return 1 - (distance / Math.max(source.length, target.length));
}

export function calculateRelevance(text, query, field = 'name') {
  if (!text || !query) return 0;

  const textLower = String(text).toLowerCase();
  const queryLower = String(query).toLowerCase();
  const words = queryLower.split(/\s+/).filter((word) => word.length > 0);
  const weight = FIELD_WEIGHT[field] || 1;

  let score = 0;

  words.forEach((word) => {
    const exactWordPattern = new RegExp(`\\b${escapeRegex(word)}\\b`, 'i');
    if (exactWordPattern.test(textLower)) score += 10 * weight;
    if (textLower.startsWith(word)) score += 7 * weight;
    if (textLower.includes(word)) score += 5 * weight;

    const similarity = levenshteinSimilarity(word, textLower);
    if (similarity > 0.7) score += similarity * 3 * weight;
  });

  const lengthRatio = Math.min(queryLower.length, textLower.length) / Math.max(queryLower.length, textLower.length);
  if (lengthRatio > 0.5) score += lengthRatio * 2;

  return score;
}
