import { z } from 'zod';
import { TOPICS, TOPIC_KEYS, TOPIC_NAMES, QU, QM } from './topics.js';

export const AnalyzeRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(10, 'Please paste a project request (at least 10 characters).')
    .max(6000, 'Project request must be 6000 characters or fewer.'),
  reply: z
    .string()
    .trim()
    .max(6000, 'Client reply must be 6000 characters or fewer.')
    .optional()
    .default(''),
});

export const GeminiItemSchema = z.object({
  topic: z.enum(TOPIC_KEYS),
  label: z.enum(['c', 'u']),
  quote: z.string().trim().min(1).max(300),
  reason: z.string().trim().max(240).optional().default(''),
});

export const GeminiAnalysisSchema = z.object({
  items: z.array(GeminiItemSchema).max(60),
  clarifyingQuestions: z
    .array(
      z.object({
        topic: z.enum(TOPIC_KEYS),
        question: z.string().trim().min(5).max(300),
      })
    )
    .max(25)
    .optional()
    .default([]),
});

export const NormalizedAnalysisSchema = z.object({
  text: z.string().min(1),
  reply: z.string().default(''),
  combinedText: z.string().min(1),
  mode: z.enum(['gemini', 'fallback']),
  fallbackReason: z.string().nullable().optional(),
  items: z.array(
    z.object({
      id: z.string(),
      topic: z.enum(TOPIC_KEYS),
      label: z.enum(['c', 'u']),
      quote: z.string().min(1),
      reason: z.string().optional(),
      start: z.number().int().nonnegative(),
      end: z.number().int().nonnegative(),
    })
  ),
  st: z.record(z.enum(TOPIC_KEYS), z.enum(['c', 'u', 'm'])),
  decisions: z.array(
    z.object({
      topic: z.enum(TOPIC_KEYS),
      name: z.string(),
      status: z.enum(['c', 'u', 'm']),
      confirmedCount: z.number().int().nonnegative(),
      unclearCount: z.number().int().nonnegative(),
    })
  ),
  qs: z.array(
    z.object({
      id: z.string(),
      topic: z.enum(TOPIC_KEYS).optional(),
      t: z.string().min(1),
      on: z.boolean(),
    })
  ),
  brief: z.array(
    z.object({
      k: z.enum(TOPIC_KEYS),
      name: z.string(),
      v: z.string(),
      orig: z.string(),
      s: z.enum(['c', 'u', 'm']),
    })
  ),
  list: z.array(
    z.object({
      id: z.string(),
      text: z.string().min(1),
      done: z.boolean(),
      tbc: z.boolean(),
    })
  ),
  all: z.boolean().default(false),
});

export function buildCombinedText(text, reply = '') {
  const cleanText = (text || '').trim();
  const cleanReply = (reply || '').trim();
  if (!cleanReply) return cleanText;
  return `${cleanText}\n\nClient reply:\n${cleanReply}`;
}

function findQuoteRange(combinedText, quote, usedRanges) {
  if (!quote) return null;
  const lowerCombined = combinedText.toLowerCase();
  const lowerQuote = quote.toLowerCase();

  let searchFrom = 0;
  while (searchFrom < combinedText.length) {
    let idx = combinedText.indexOf(quote, searchFrom);
    if (idx === -1) {
      idx = lowerCombined.indexOf(lowerQuote, searchFrom);
    }
    if (idx === -1) return null;

    const end = idx + quote.length;
    const overlapsSame = usedRanges.some(
      (r) => r.start === idx && r.end === end
    );
    if (!overlapsSame) {
      return { start: idx, end, exactQuote: combinedText.slice(idx, end) };
    }
    searchFrom = idx + 1;
  }

  const firstIdx = lowerCombined.indexOf(lowerQuote);
  if (firstIdx !== -1) {
    return {
      start: firstIdx,
      end: firstIdx + quote.length,
      exactQuote: combinedText.slice(firstIdx, firstIdx + quote.length),
    };
  }
  return null;
}

/**
 * Converts either AI-returned items or deterministic rule-matched items into the
 * validated, normalized BriefReady data model with decision checklist, brief,
 * deliverables checklist, and clarifying questions.
 */
export function buildNormalizedAnalysis({
  text,
  reply = '',
  rawItems = [],
  aiQuestions = [],
  mode = 'fallback',
  fallbackReason = null,
}) {
  const combinedText = buildCombinedText(text, reply);
  const seen = new Set();
  const usedRanges = [];
  const items = [];
  let seq = 1;

  for (const raw of rawItems) {
    if (!raw || !TOPIC_KEYS.includes(raw.topic) || !['c', 'u'].includes(raw.label)) {
      continue;
    }
    const trimmed = String(raw.quote || '').trim();
    if (!trimmed) continue;

    let start = typeof raw.start === 'number' ? raw.start : -1;
    let end = typeof raw.end === 'number' ? raw.end : -1;
    let exactQuote = trimmed;

    if (
      start < 0 ||
      end <= start ||
      end > combinedText.length ||
      combinedText.slice(start, end).toLowerCase() !== trimmed.toLowerCase()
    ) {
      const located = findQuoteRange(combinedText, trimmed, usedRanges);
      if (!located) continue; // Ignore hallucinated quotes not present in the source text
      start = located.start;
      end = located.end;
      exactQuote = located.exactQuote;
    }

    const dedupeKey = `${raw.label}:${raw.topic}:${exactQuote.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    usedRanges.push({ start, end });

    items.push({
      id: `item-${seq++}`,
      topic: raw.topic,
      label: raw.label,
      quote: exactQuote,
      reason: raw.reason || '',
      start,
      end,
    });
  }

  // Decision checklist across all 11 topics
  const st = {};
  const decisions = TOPICS.map(([k, name]) => {
    const topicItems = items.filter((i) => i.topic === k);
    const confirmedCount = topicItems.filter((i) => i.label === 'c').length;
    const unclearCount = topicItems.filter((i) => i.label === 'u').length;
    const status = confirmedCount > 0 ? 'c' : unclearCount > 0 ? 'u' : 'm';
    st[k] = status;
    return { topic: k, name, status, confirmedCount, unclearCount };
  });

  // Build clarifying questions (unclear first, then missing)
  const aiQByTopic = new Map();
  for (const aq of aiQuestions || []) {
    if (aq && TOPIC_KEYS.includes(aq.topic) && aq.question && !aiQByTopic.has(aq.topic)) {
      aiQByTopic.set(aq.topic, aq.question.trim());
    }
  }

  const qs = [];
  for (const [k] of TOPICS) {
    const unclearItems = items.filter((i) => i.topic === k && i.label === 'u');
    if (st[k] === 'u' || (unclearItems.length > 0 && QU[k])) {
      const quotesStr = [...new Set(unclearItems.map((i) => `“${i.quote}”`))].join(', ');
      const prompt = aiQByTopic.get(k) || QU[k] || 'Please explain what you mean.';
      qs.push({
        id: `q-${seq++}`,
        topic: k,
        t: unclearItems.length ? `You wrote ${quotesStr}. ${prompt}` : prompt,
        on: true,
      });
    }
  }
  for (const [k] of TOPICS) {
    if (st[k] === 'm') {
      qs.push({
        id: `q-${seq++}`,
        topic: k,
        t: aiQByTopic.get(k) || QM[k],
        on: true,
      });
    }
  }

  const brief = TOPICS.map(([k, name]) => {
    const c = items.filter((i) => i.topic === k && i.label === 'c');
    const u = items.filter((i) => i.topic === k && i.label === 'u');
    let v = c.length ? c.map((i) => `- “${i.quote}”`).join('\n') : 'To be confirmed';
    if (u.length) {
      v += `${c.length ? '\n' : ' '}(unclear wording from client: ${u.map((i) => `“${i.quote}”`).join(', ')})`;
    }
    return {
      k,
      name,
      v,
      orig: v,
      s: st[k],
    };
  });

  const list = [];
  for (const [k, name] of TOPICS) {
    const confirmed = items.filter((i) => i.topic === k && i.label === 'c');
    confirmed.forEach((i) => {
      list.push({
        id: `chk-${seq++}`,
        text: `${name}: “${i.quote}”`,
        done: false,
        tbc: false,
      });
    });
    if (st[k] !== 'c') {
      list.push({
        id: `chk-${seq++}`,
        text: `${name}: To be confirmed`,
        done: false,
        tbc: true,
      });
    }
  }

  const result = {
    text: text.trim(),
    reply: (reply || '').trim(),
    combinedText,
    mode,
    fallbackReason,
    items,
    st,
    decisions,
    qs,
    brief,
    list,
    all: false,
  };

  return NormalizedAnalysisSchema.parse(result);
}

export function getTopicName(key) {
  return TOPIC_NAMES[key] || key;
}
