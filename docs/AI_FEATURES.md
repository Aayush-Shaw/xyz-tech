# AI features

The assignment judges whether AI adds real value or is decoration. Each feature below sits inside a moment where a manager or employee would otherwise struggle, and each one has a clear input and output.

Until Phase 10, every AI function is a local stub in `src/lib/ai/` that returns believable results after a short delay (1200 to 1800ms). The UI, loading states and error states are built now against these stubs. Phase 10 replaces the function bodies only. The signatures below do not change.

## Shared rules

- Every AI function is `async`, takes plain typed data, and returns plain typed data.
- Stubs use simple rules over the real input (for example, an average of the scores or a keyword check) so they react to what the user typed. They must not return one fixed string.
- Every AI call shows a skeleton or typing indicator while waiting and a retry button on failure.
- Buttons that trigger an AI call are disabled while it runs, to protect free-tier rate limits.
- The UI never states AI output as fact. Label it with the AI marker from `DESIGN.md`.

## AI-1. Trend summary (employee dashboard)

**Problem:** scores in a timeline are hard to read as a story.
**Where:** `TrendSummaryCard`, in the summary/insights column (below Personal Growth Plan).
**Behavior:** loads once after the reviews load, shows 2 to 3 plain, factual sentences summarizing the last 3 months: what the employee worked on, which scores improved, declined, or stayed steady, and current standing. Does not include improvement plans, goals, action steps, or coaching advice (those belong in AI-5). A small "Refresh" icon button regenerates it. If there are fewer than 2 reviews, show "A summary appears after your second review." and make no AI call.

```ts
// src/lib/ai/trendSummary.ts
export async function summarizeTrend(employeeName: string, reviews: Review[]): Promise<string>
```

Cache the result by `employeeId + latest review id` in memory so reopening the page does not call the API again.

## AI-2. Feedback coach (manager review form)

**Problem:** managers write vague comments like "good work".
**Where:** `ReviewForm`, a "Improve with AI" button under the comment field. Enabled when the comment has at least 10 characters.
**Behavior:** shows a suggestion panel with a rewritten, more specific comment and up to 3 short tips ("Mention a concrete example", "Say what to do next month"). Two buttons: "Use this comment" replaces the textarea text, "Dismiss" closes the panel. The manager's original text is never changed without a click.

```ts
// src/lib/ai/feedbackCoach.ts
export type FeedbackCoachInput = {
  employeeName: string;
  outputQuality: Score | null;
  attendance: Score | null;
  teamwork: Score | null;
  comment: string;
};
export type FeedbackCoachResult = { improved: string; tips: string[] };
export async function improveFeedback(input: FeedbackCoachInput): Promise<FeedbackCoachResult>
```

## AI-3. Score vs comment check (manager review form)

**Problem:** the numbers say one thing and the written feedback says another.
**Where:** `ReviewForm`. Runs when the manager taps "Save review", after the form is valid and before saving.
**Behavior:** if the check finds a mismatch, show an inline warning card above the buttons with a one-sentence explanation, for example "Teamwork is 5 but the comment mentions poor communication." Two buttons: "Edit review" and "Save anyway". If consistent, save directly. If the check itself fails, save directly without blocking the manager.

```ts
// src/lib/ai/consistencyCheck.ts
export type ConsistencyInput = {
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
};
export type ConsistencyResult = { isConsistent: boolean; message: string | null };
export async function checkConsistency(input: ConsistencyInput): Promise<ConsistencyResult>
```

The seed data includes one review (Sneha Rao, last month) that is a deliberate mismatch for demos.

## AI-4. HR chat (manager only)

**Problem:** answering "who hasn't been reviewed" or "who is struggling" means scanning the whole dashboard.
**Where:** a floating "Ask" button on the manager dashboard opens `HrChatSheet`.
**Behavior:** a simple chat. Suggested question chips above the input:
- "Who hasn't been reviewed this month?"
- "Who has the lowest scores?"
- "Who improved the most?"

Messages are kept in component state for the session only. While waiting, show the typing dots.

```ts
// src/lib/ai/hrAssistant.ts
export type HrContext = { employees: User[]; reviews: Review[]; month: string };
export async function askHrAssistant(question: string, context: HrContext): Promise<string>
```

Stub: match a few keywords and compute the answer from `context` in code.

## AI-5. Personalized growth plan (employee dashboard)

**Problem:** a summary tells an employee how they scored, not what to work on next or how to improve before the next review.
**Where:** `GrowthPlanCard`, directly below `SummaryCard` on mobile and in the secondary column on desktop, kept visually separate from `TrendSummaryCard`.
**Behavior:** uses the employee's latest up to 3 reviews (or 1–2 if fewer exist) with score averages and deltas computed in TypeScript first. Displays:
- **Overall goal:** one clear sentence on what to focus on next.
- **What's going well:** one strength grounded in recent reviews with encouragement to maintain it.
- **Focus priorities (`1–2` areas):** priority badge (`high`, `medium`, or `maintain`), factual evidence from scores and manager comments, a concrete goal, `2–3` practical daily action steps, and an observable measure for the next monthly review. For employees who are already strong across all dimensions without issues in comments, uses `Consistency` (`maintain`) rather than inventing weaknesses.
- **Next step:** one simple action to start immediately.
- **Limited history / empty / error states:** if 0 reviews exist, makes no AI call and shows `"Your personal growth plan becomes available after your first monthly review."` With 1 review, displays a clear notice that guidance is based on a single check-in. Shows a structured skeleton while loading (respecting the `1000ms` minimum loading time), disables the refresh icon button while running, and shows `"Couldn't generate this. Try again."` with a retry button on error without blocking the review timeline.

```ts
// src/lib/ai/growthPlan.ts
export async function generateGrowthPlan(employeeName: string, reviews: Review[]): Promise<GrowthPlan>
```

Cache the result by `employeeId + latest review id` in memory so reopening the page does not call the API again. Route handler: `src/app/api/ai/growth-plan/route.ts`.

## Phase 10: real integration plan

Do not start before the user asks. The provider is not chosen yet. Ask the user which free API to use (for example Google Gemini or Groq) and check its current free-tier limits and docs before writing code. Write the route handlers using the conventions of the installed Next.js version (read the current Route Handlers docs), and the provider's current SDK or REST docs, not older examples.

Rules for the real version:

1. **Server only.** Calls go through Next.js route handlers at `src/app/api/ai/<feature>/route.ts`. The API key lives in `.env.local` and is never sent to the browser. The `src/lib/ai/*.ts` functions become thin `fetch("/api/ai/...")` wrappers with the same signatures.
2. **Structured output.** Ask the model for JSON that matches the result types above, validate it before using it, and fall back to a friendly error if it does not match.
3. **Do not let the model count.** For HR chat, compute the facts in code first (who is missing a review, averages, trends) and give those facts to the model to phrase as an answer. Models are unreliable at counting and filtering lists, and this keeps answers correct.
4. **Minimum data.** Send only what the feature needs: names and scores and comments for the relevant employee, not the whole database, unless the question needs it.
5. **Fail soft.** A failed AI call never blocks saving a review or viewing history.
6. **Limits.** Disable buttons while a call runs, cache the trend summary, and keep prompts short to stay inside the free tier.
7. **Known gap.** With hardcoded login the route handlers cannot truly verify who is calling. Note this in the final documentation as a limitation, and state that real auth would fix it.

## Material for the submission note

Be ready to explain why these five were chosen: each one removes a specific friction (vague feedback, mismatched scores, unreadable trends, unclear next-month development steps, slow answers to HR questions), each keeps the human in control (suggestions need a click, growth plans are presented as guidance), and the code does the counting while the model does the wording. List what would come next with more time: tone and bias checks on comments, per-team insights, and evaluating output quality with a small test set.
