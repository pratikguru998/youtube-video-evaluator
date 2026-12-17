// Pure scoring. `scores` is {criterionId: 1..5}; missing = unscored.
import {SECTIONS, CRITERIA, CRITERION_BY_ID} from '../data/criteria.js';
import {LENSES} from '../data/lenses.js';

const isScored = (v) => Number.isInteger(v) && v >= 1 && v <= 5;
// Weighted mean of [value, weight] pairs, ignoring missing values.
const wmean = (pairs) => {
  const ok = pairs.filter(([v]) => v != null);
  const w = ok.reduce((a, [, x]) => a + x, 0);
  return w ? ok.reduce((a, [v, x]) => a + v * x, 0) / w : null;
};

export function sectionScores(scores) {
  return SECTIONS.map((s) => ({
    id: s.id, title: s.title, short: s.short, icon: s.icon, weight: s.weight,
    score: wmean(s.criteria.map((c) => [isScored(scores[c.id]) ? scores[c.id] : null, c.w])),
    scored: s.criteria.filter((c) => isScored(scores[c.id])).length,
    total: s.criteria.length,
  }));
}

export function lensScores(scores) {
  return LENSES.map((lens) => {
    const entries = Object.entries(lens.weights);
    const drivers = entries.filter(([id]) => isScored(scores[id]))
      .map(([id, weight]) => ({id, label: CRITERION_BY_ID[id].label, score: scores[id], weight}));
    const total = entries.reduce((a, [, w]) => a + w, 0);
    return {
      ...lens,
      score: wmean(drivers.map((d) => [d.score, d.weight])),
      coverage: drivers.reduce((a, d) => a + d.weight, 0) / total,
      strongest: [...drivers].sort((a, b) => b.score - a.score || b.weight - a.weight).filter((d) => d.score >= 4).slice(0, 2),
      weakest: [...drivers].sort((a, b) => a.score - b.score || b.weight - a.weight).filter((d) => d.score <= 2).slice(0, 2),
    };
  });
}

export const BANDS = [
  {min: 4.0, key: 'make', label: 'Make it', tone: 'good'},
  {min: 3.3, key: 'sharpen', label: 'Promising: fix the weakest link', tone: 'ok'},
  {min: 2.5, key: 'rework', label: 'Rework before filming', tone: 'warn'},
  {min: 0, key: 'drop', label: 'Drop it or find a new angle', tone: 'bad'},
];
const ORDER = BANDS.map((b) => b.key);

export function evaluate(scores = {}, evidence = {}) {
  const scored = CRITERIA.filter((c) => isScored(scores[c.id]));
  const sections = sectionScores(scores);
  const overall = wmean(sections.map((s) => [s.score, s.weight]));
  const coverage = scored.length / CRITERIA.length;
  const confidence = scored.length ? scored.filter((c) => evidence[c.id]).length / scored.length : 0;
  const redFlags = scored.filter((c) => scores[c.id] <= 2)
    .sort((a, b) => scores[a.id] - scores[b.id] || Number(Boolean(b.critical)) - Number(Boolean(a.critical)) || b.w - a.w);
  const knockouts = redFlags.filter((c) => c.critical);

  // The viewer journey is a chain, so name the weakest stage rather than averaging it away.
  const rated = sections.filter((s) => s.score != null);
  const weakest = rated.length >= 2 ? [...rated].sort((a, b) => a.score - b.score || b.weight - a.weight)[0] : null;

  const rank = (c) => {
    const v = scores[c.id];
    if (c.critical && isScored(v) && v <= 2) return 0;
    if (c.critical && !isScored(v)) return 1;
    if (isScored(v) && v <= 2) return 2;
    if (!isScored(v)) return 3;
    if (v === 3) return evidence[c.id] ? null : 4;
    return c.critical && !evidence[c.id] ? 5 : null;
  };
  const REASONS = ['Critical risk', 'Critical unknown', 'Weak', 'Unknown', 'Unproven guess', 'Unproven strength'];
  const fixNext = CRITERIA.map((c) => ({c, r: rank(c)})).filter((x) => x.r != null)
    .sort((a, b) => a.r - b.r || b.c.w - a.c.w).slice(0, 5)
    .map(({c, r}) => ({...c, reason: REASONS[r], score: scores[c.id]}));

  let verdict = null;
  const warnings = [];
  if (overall != null && scored.length >= 5) {
    let band = BANDS.find((b) => overall >= b.min);
    if (knockouts.length) {
      warnings.push(`${knockouts.map((k) => k.label).join(', ')} scored 2 or less. That breaks the chain, so the verdict is capped at “Rework”.`);
      band = BANDS[Math.max(ORDER.indexOf(band.key), ORDER.indexOf('rework'))];
    }
    if (coverage < 0.6) warnings.push(`Only ${Math.round(coverage * 100)}% of criteria are scored, so this verdict is provisional.`);
    if (confidence < 0.4) warnings.push('Most scores are not backed by evidence yet. It is easy to overrate your own video.');
    verdict = {...band, provisional: coverage < 0.6};
  }
  return {overall, coverage, confidence, scoredCount: scored.length, total: CRITERIA.length,
    sections, lenses: lensScores(scores), verdict, warnings, knockouts, redFlags, weakest, fixNext};
}

export const fmt = (v) => (v == null ? '–' : v.toFixed(1));
export const toneFor = (v) => (v == null ? 'none' : v >= 4 ? 'good' : v >= 3.3 ? 'ok' : v >= 2.5 ? 'warn' : 'bad');
