import { TOPICS, TOPIC_KEYS } from '../src/lib/topics.js';
import {
  AnalyzeRequestSchema,
  GeminiAnalysisSchema,
  buildCombinedText,
  buildNormalizedAnalysis,
} from '../src/lib/schema.js';
import { analyzeLocally } from '../src/lib/localAnalyzer.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];
const MAX_ATTEMPTS = 3;

const SYSTEM_PROMPT = `You are BriefReady, a precise project-brief analyst.
Your job is to inspect a client's project request (and optional client follow-up reply) across 11 topics and extract ONLY verbatim substrings from the text. Never invent requirements or guess details that are not written.

Topics (use exact key):
${TOPICS.map(([k, name]) => `- "${k}": ${name}`).join('\n')}

Labels:
- "c": Confirmed — explicitly stated, concrete, measurable, or unambiguous requirement/fact.
- "u": Unclear — subjective, vague, or open-ended wording that needs clarification (e.g. "modern", "ASAP", "simple", "affordable", "etc", "a few pages", "secure", "all the features").

Rules:
1. Every "quote" MUST be an exact, verbatim substring copied character-for-character from the user's text.
2. Do not fabricate quotes or merge non-adjacent phrases into one quote.
3. For "clarifyingQuestions", write short, polite, specific questions only for unclear ("u") or missing topics.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING', enum: TOPIC_KEYS },
          label: { type: 'STRING', enum: ['c', 'u'] },
          quote: { type: 'STRING' },
          reason: { type: 'STRING' },
        },
        required: ['topic', 'label', 'quote'],
      },
    },
    clarifyingQuestions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING', enum: TOPIC_KEYS },
          question: { type: 'STRING' },
        },
        required: ['topic', 'question'],
      },
    },
  },
  required: ['items'],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGeminiOnce({ apiKey, model, combinedText }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Analyze the following client text and return JSON:\n\n"""\n${combinedText}\n"""`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      const retryable = response.status === 429 || response.status >= 500;
      const err = new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
      err.status = response.status;
      err.retryable = retryable;
      throw err;
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      const err = new Error('Gemini returned an empty response payload.');
      err.retryable = true;
      throw err;
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      const err = new Error('Gemini returned invalid JSON.');
      err.retryable = true;
      throw err;
    }

    const validated = GeminiAnalysisSchema.safeParse(parsedJson);
    if (!validated.success) {
      const err = new Error('Gemini JSON failed schema validation.');
      err.retryable = true;
      throw err;
    }

    return validated.data;
  } finally {
    clearTimeout(timeout);
  }
}

export async function analyzeRequest(body, env = process.env) {
  const parsedReq = AnalyzeRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    const firstErr = parsedReq.error.issues[0]?.message || 'Invalid request input.';
    const error = new Error(firstErr);
    error.statusCode = 400;
    throw error;
  }

  const { text, reply } = parsedReq.data;
  const apiKey = (env?.GEMINI_API_KEY || '').trim();
  const model = (env?.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;

  if (!apiKey) {
    return analyzeLocally(
      text,
      reply,
      'Gemini API key not configured; running deterministic local analyzer.'
    );
  }

  const combinedText = buildCombinedText(text, reply);
  const candidateModels = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  let lastError = null;

  for (const activeModel of candidateModels) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const aiOutput = await callGeminiOnce({
          apiKey,
          model: activeModel,
          combinedText,
        });
        const normalized = buildNormalizedAnalysis({
          text,
          reply,
          rawItems: aiOutput.items,
          aiQuestions: aiOutput.clarifyingQuestions,
          mode: 'gemini',
        });
        return normalized;
      } catch (err) {
        lastError = err;
        if (err.status === 404) {
          // Model deprecated/unavailable on this key -> try next fallback model immediately
          break;
        }
        if (attempt < MAX_ATTEMPTS && (err.retryable !== false || err.name === 'AbortError')) {
          await sleep(350 * Math.pow(2, attempt - 1));
          continue;
        }
        return analyzeLocally(
          text,
          reply,
          `Gemini unavailable (${lastError?.message || 'unknown error'}); fell back to local analyzer.`
        );
      }
    }
  }

  return analyzeLocally(
    text,
    reply,
    `Gemini unavailable (${lastError?.message || 'unknown error'}); fell back to local analyzer.`
  );
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await analyzeRequest(body, process.env);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    const status = err.statusCode || 500;
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message || 'Analysis failed.' }));
  }
}
