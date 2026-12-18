/**
 * Site-success OKRs — H2 2026 (29 Aug – 31 Dec 2026). Nick-locked numbers only.
 *
 * Current locked 2026-08-30 ~15:40 CEST (Nick). Do not invent newer currents beyond this lock.
 *
 * Filter recipe (must stay identical; not visitor chrome):
 * - PRs: alehar9320/astro-cloudflare-personal-website, state=MERGED, base=main, count by mergedAt.
 * - Visitors: PostHog project 171414 (eu), $pageview, $host = me.alehar.workers.dev,
 *   filterTestAccounts = true, exclude $os = Linux (Alexander, Grok Bot/agents, datacenter).
 *   No localhost / *-me.alehar.workers.dev preview hosts.
 * - Contact-card: $autocapture with element href containing linkedin.com OR element text
 *   containing "Get in touch", same host + Linux-exclude. Unique persons.
 * - PR Success: repo:alehar9320/astro-cloudflare-personal-website is:pr base:main;
 *   success = merged / (merged + unmerged closed). Nick-locked 2026-09-04 CEST.
 */

export type ProgressDirection = 'up' | 'down' | 'none';

export type KeyResult = {
  id: string;
  label: string;
  window: string;
  baselineLabel: string;
  currentLabel: string;
  targetLabel: string;
  baseline: number;
  current: number;
  target: number;
  direction: ProgressDirection;
  note?: string;
  tooltip?: string;
};

export type Objective = {
  id: string;
  title: string;
  results: readonly KeyResult[];
  supporting: readonly string[];
};

export const OKR_COLUMNS = ['Baseline', 'Current', 'Target'] as const;

export const OBJECTIVES: readonly Objective[] = [
  {
    id: 'O1',
    title: 'Real people find the site',
    results: [
      {
        id: 'KR1.1',
        label: 'Unique visitors',
        window: '14 days',
        baselineLabel: '297',
        currentLabel: '447',
        targetLabel: '400',
        baseline: 297,
        current: 447,
        target: 400,
        direction: 'up',
      },
      {
        id: 'KR1.2',
        label: 'Bounce rate',
        window: '14 days',
        baselineLabel: '82.5%',
        currentLabel: '84.3%',
        targetLabel: '≤ 70%',
        baseline: 82.5,
        current: 84.3,
        target: 70,
        direction: 'down',
      },
    ],
    supporting: [],
  },
  {
    id: 'O2',
    title: 'A hire path visitors can take',
    results: [
      {
        id: 'KR2.2',
        label: 'LinkedIn / Get in touch',
        window: '30 days',
        baselineLabel: '0',
        currentLabel: '0',
        targetLabel: '5',
        baseline: 0,
        current: 0,
        target: 5,
        direction: 'up',
      },
    ],
    supporting: ['Hire tracking in PostHog — live', 'Hire path stays LinkedIn only'],
  },
  {
    id: 'O3',
    title: 'Shipping stays visible week to week',
    results: [
      {
        id: 'KR3.1',
        label: 'PRs merged to main',
        window: '7 days',
        baselineLabel: '25',
        currentLabel: '48',
        targetLabel: 'median ≥ 8 / week through Dec',
        baseline: 25,
        current: 48,
        target: 8,
        direction: 'none',
        note: "August's 200 merges in 30 days was a farm spike — target is steady weeks, not that peak",
      },
      {
        id: 'KR3.2',
        label: 'PR Success',
        window: '7 days',
        tooltip: 'Opened PRs that merged. Human and AI changes.',
        baselineLabel: '47%',
        currentLabel: '41%',
        targetLabel: '—',
        baseline: 47,
        current: 41,
        target: 0,
        direction: 'none',
      },
    ],
    supporting: ['At least half of weekly merges visitor-facing, for 8 weeks before year-end'],
  },
];

/** PR velocity windows — Nick-locked 2026-09-04 CEST from GitHub merged: recipe. */
export const PR_VELOCITY: readonly KeyResult[] = [
  {
    id: 'pv-day',
    label: 'Today vs yesterday',
    window: 'day',
    baselineLabel: '—',
    currentLabel: '2 vs 4',
    targetLabel: '—',
    baseline: 4,
    current: 2,
    target: 0,
    direction: 'none',
  },
  {
    id: 'pv-week',
    label: 'This week vs last week',
    window: 'week',
    baselineLabel: '—',
    currentLabel: '15 vs 20',
    targetLabel: '—',
    baseline: 20,
    current: 15,
    target: 0,
    direction: 'none',
  },
  {
    id: 'pv-month',
    label: 'This month vs last month',
    window: 'month',
    baselineLabel: '—',
    currentLabel: '12 vs 0',
    targetLabel: '—',
    baseline: 0,
    current: 12,
    target: 0,
    direction: 'none',
  },
  {
    id: 'pv-quarter',
    label: 'This quarter vs last quarter',
    window: 'quarter',
    baselineLabel: '—',
    currentLabel: '223 vs 144',
    targetLabel: '—',
    baseline: 144,
    current: 223,
    target: 0,
    direction: 'none',
  },
  {
    id: 'pv-year',
    label: 'This year vs last year',
    window: 'year',
    baselineLabel: '—',
    currentLabel: '410 vs 0',
    targetLabel: '—',
    baseline: 0,
    current: 410,
    target: 0,
    direction: 'none',
  },
];

/**
 * Quiet bar only when Current sits between Baseline and Target in the expected
 * direction. KR3.1 is a future median floor (direction none) — never a miss bar
 * because 25 > 8.
 */
export function progressTowardTarget(kr: KeyResult): number | null {
  if (kr.direction === 'none') return null;
  if (kr.direction === 'up') {
    if (!(kr.current > kr.baseline && kr.current <= kr.target)) return null;
    const span = kr.target - kr.baseline;
    if (span <= 0) return null;
    return ((kr.current - kr.baseline) / span) * 100;
  }
  if (!(kr.current < kr.baseline && kr.current >= kr.target)) return null;
  const span = kr.baseline - kr.target;
  if (span <= 0) return null;
  return ((kr.baseline - kr.current) / span) * 100;
}
