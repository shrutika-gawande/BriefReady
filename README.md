# BriefReady

> Built for **CodeWarriors India 2026 - National Hackathon** · Round 2: The Build · Team ICode

Turn vague client requests into clear, structured briefs, without guessing.

**Live app:** [your Vercel URL]

## The problem

- **Subjective language hides scope.** Words like "modern", "simple", "clean" and "ASAP" get interpreted differently, which causes expensive rework.
- **Silent omissions become disputes.** Budget, revision limits, hosting and content ownership are often left out until delivery has started.
- **Generic AI tools hallucinate.** Standard chat prompts invent requirements to sound complete instead of flagging what the client never stated.

## How BriefReady works

**Principle: quote everything, flag the fuzzy, ask, never assume.**

Every requirement across 11 project topics is classified as one of three things:

| Status | Meaning |
| --- | --- |
| **Confirmed** | Backed by a verbatim quote from the client's text |
| **Unclear** | Ambiguous wording, flagged before scoping starts |
| **Missing** | Not stated, marked *To be confirmed (TBC)* |

The 11 topics are: Project Type, Pages, Features, Content, Timeline, Budget, Tech, Design, Audience, Definition of Done and Revisions.

## Features

- **Gemini JSON analysis with fallback.** A serverless `/api/analyze` endpoint calls Google Gemini with a `responseSchema`. If the API is offline or unconfigured, it falls back to a deterministic local analyzer (23 rules).
- **Interactive quote highlighting.** A sticky "Original wording" panel highlights Confirmed and Unclear spans inline. Clicking a highlight jumps to that finding.
- **11-topic decision checklist.**
- **4 dedicated workspaces:**
  - **Review**: audit the request, filter findings by All, Confirmed, Unclear or Missing
  - **Brief**: edit all 11 sections, with live Markdown output, copy and `.md` download
  - **Checklist**: Confirmed deliverables kept separate from open / TBC items
  - **Questions**: auto-generated polite follow-ups for Unclear and Missing topics, with a live client message preview
- **Client reply support.** An optional follow-up reply is analysed together with the original request.
- **Browser storage.** Drafts, edits and recent history persist in `localStorage`.
- **Light and dark themes** with a persistent toggle and a local-only privacy mode.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS |
| API and AI | Serverless `/api/analyze` (Vercel-ready Node handler), Google Gemini `generateContent` REST API |
| Validation and reliability | Zod, retry with exponential backoff, local rule-based fallback |

### Data flow

```
Pasted request + optional reply
  → Zod input check
  → /api/analyze (Gemini JSON + retry)
  → Quote offset verification
  → Local fallback if needed
  → 4-workspace studio + localStorage
```

## Engineering highlights

- **Grounding AI quotes to exact text.** LLMs cannot reliably count character offsets, so BriefReady validates AI quotes with Zod, locates exact or case-insensitive verbatim substrings in the request, prevents overlapping spans, and discards any phrase that can't be found. Nothing ungrounded gets a "Confirmed" label.
- **Graceful degradation.** Both the client and the server use timeouts and exponential-backoff retries on HTTP 429, 5xx or malformed JSON. If `GEMINI_API_KEY` is missing or the API fails, the app switches to the local analyzer with the same output schema.
- **Local and serverless parity.** A custom Vite middleware mounts the same serverless handler at `/api/analyze` during development, so local behaviour matches the deployed app.

## Getting started

```bash
git clone https://github.com/<your-username>/briefready.git
cd briefready
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | No | Enables Gemini analysis. Without it, the app uses the local rule-based analyzer. |

When deploying to Vercel, set `GEMINI_API_KEY` in **Project Settings → Environment Variables**.

## Verification

- Schema and reliability checks: 400 on invalid input, fallback returns all 11 topics, a mocked Gemini 503 recovers through retry, and invalid JSON triggers the fallback.
- Production build (`npm run build`) transforms 52 modules cleanly.
- Live server probe: `GET /` returns 200 and `POST /api/analyze` returns validated, normalized JSON.
- Light and dark theme persistence and all 4 workspaces checked.

## Known limitations

- The Quote Lock audit report and one-click user override are not exposed in the UI yet.
- Questions follow the fixed 11-topic order and are not ranked by risk.
- Replying to a client re-analyses the combined text, but doesn't show which TBC items were resolved or flag contradictions.
- Without an API key, the fallback is English-only. Drafts are stored in the browser only, with no cloud sync.

## Roadmap (Round 3)

1. **Quote Lock.** Strict grounding with a live audit badge, plus user override to reclassify misread quotes.
2. **Ranked Questions.** Clarifying questions ordered by project risk: Scope, Deadline and Budget first, then Content and Features, then Design and Polish.
3. **Reply-to-Update.** Mark resolved open items as Confirmed and flag contradictions such as changed dates or budgets.

## Hackathon

- **Event:** CodeWarriors India 2026 - National Hackathon
- **Round:** 2 (The Build)
- **Team:** Team ICode
- **Leader:** Shrutika Gawande