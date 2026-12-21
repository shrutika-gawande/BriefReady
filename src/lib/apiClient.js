import { AnalyzeRequestSchema, NormalizedAnalysisSchema } from './schema.js';
import { analyzeLocally } from './localAnalyzer.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Calls the serverless /api/analyze endpoint with client-side retries,
 * Zod schema validation, and automatic fallback to the local analyzer.
 */
export async function analyzeProjectRequest({ text, reply = '', localOnly = false }) {
  const checkedInput = AnalyzeRequestSchema.safeParse({ text, reply });
  if (!checkedInput.success) {
    throw new Error(
      checkedInput.error.issues[0]?.message || 'Please paste a valid project request.'
    );
  }

  const cleanText = checkedInput.data.text;
  const cleanReply = checkedInput.data.reply;

  if (localOnly) {
    return analyzeLocally(
      cleanText,
      cleanReply,
      'Local-only mode enabled — analysed strictly in your browser.'
    );
  }

  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ text: cleanText, reply: cleanReply }),
      });

      if (!response.ok) {
        let msg = `API error (${response.status})`;
        try {
          const errBody = await response.json();
          if (errBody?.error) msg = errBody.error;
        } catch {
          // Ignore non-JSON body
        }
        if (response.status === 400) {
          throw Object.assign(new Error(msg), { fatal: true });
        }
        throw new Error(msg);
      }

      const json = await response.json();
      const validated = NormalizedAnalysisSchema.safeParse(json);
      if (!validated.success) {
        throw new Error('Server response failed schema validation.');
      }
      return validated.data;
    } catch (err) {
      if (err.fatal) throw err;
      lastError = err;
      if (attempt < maxAttempts) {
        await sleep(300 * attempt);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  return analyzeLocally(
    cleanText,
    cleanReply,
    `Serverless API unreachable (${lastError?.message || 'network error'}); fell back to local analyzer.`
  );
}
