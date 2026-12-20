import { NormalizedAnalysisSchema } from './schema.js';

const DRAFT_KEY = 'briefready:draft:v1';
const HISTORY_KEY = 'briefready:history:v1';
const MAX_HISTORY = 8;

export function loadDraftState() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    let analysis = null;
    if (parsed.analysis) {
      const checked = NormalizedAnalysisSchema.safeParse(parsed.analysis);
      if (checked.success) {
        analysis = checked.data;
      }
    }
    return {
      text: typeof parsed.text === 'string' ? parsed.text : '',
      reply: typeof parsed.reply === 'string' ? parsed.reply : '',
      tab: typeof parsed.tab === 'number' ? parsed.tab : 0,
      localOnly: Boolean(parsed.localOnly),
      analysis,
    };
  } catch {
    return null;
  }
}

export function saveDraftState(state) {
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        text: state.text || '',
        reply: state.reply || '',
        tab: state.tab || 0,
        localOnly: Boolean(state.localOnly),
        analysis: state.analysis || null,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearDraftState() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushHistoryEntry(analysis) {
  try {
    const history = loadHistory();
    const preview = analysis.text.slice(0, 90).replace(/\s+/g, ' ');
    const confirmed = analysis.items.filter((i) => i.label === 'c').length;
    const unclear = analysis.items.filter((i) => i.label === 'u').length;
    const missing = Object.values(analysis.st).filter((s) => s === 'm').length;

    const entry = {
      id: `hist-${Date.now()}`,
      createdAt: new Date().toISOString(),
      preview,
      text: analysis.text,
      reply: analysis.reply || '',
      mode: analysis.mode,
      counts: { confirmed, unclear, missing },
    };

    const filtered = history.filter(
      (h) => !(h.text === entry.text && (h.reply || '') === entry.reply)
    );
    const next = [entry, ...filtered].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}
