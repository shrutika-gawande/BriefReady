import { RULES } from './topics.js';
import { buildCombinedText, buildNormalizedAnalysis } from './schema.js';

/**
 * Deterministic rule-based analyzer used both offline and as a reliable fallback
 * when the Gemini API is unavailable, unconfigured, or fails schema validation.
 */
export function analyzeLocally(text, reply = '', fallbackReason = null) {
  const combinedText = buildCombinedText(text, reply);
  const rawItems = [];
  const seen = new Set();

  for (const [topic, label, re] of RULES) {
    const g = new RegExp(re.source, 'gi');
    let m;
    let count = 0;
    while ((m = g.exec(combinedText)) !== null && count < 6) {
      const quote = m[0].trim();
      if (!quote) {
        g.lastIndex++;
        continue;
      }
      const key = `${label}:${topic}:${quote.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        count++;
        rawItems.push({
          topic,
          label,
          quote,
          start: m.index,
          end: m.index + m[0].length,
          reason:
            label === 'c'
              ? 'Explicitly stated in the client text'
              : 'Vague or subjective wording that needs clarification',
        });
      }
    }
  }

  return buildNormalizedAnalysis({
    text,
    reply,
    rawItems,
    mode: 'fallback',
    fallbackReason,
  });
}
