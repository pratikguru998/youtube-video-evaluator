// Each lens re-weights the same scores (1–3) to answer one party's question.
export const LENSES = [
  {id: 'viewer', icon: '👀', title: 'Viewer', short: 'Viewer', asks: 'Is this for me, and will I be glad I clicked?',
    weights: {viewer: 3, promise: 3, curiosity: 2, hook: 3, structure: 2, length: 2, payoff: 3, value: 3, visuals: 1}},
  {id: 'youtube', icon: '📡', title: 'Recommendations', short: 'Reach', asks: 'When this is shown to people, will they choose it, stay and enjoy it?',
    weights: {demand: 3, gap: 2, promise: 2, curiosity: 3, legible: 2, hook: 3, structure: 3, payoff: 3, value: 2, channel: 1, timing: 1}},
  {id: 'creator', icon: '🎬', title: 'Creator', short: 'Creator', asks: 'Can I make this well, and does it build my channel?',
    weights: {original: 3, credible: 2, channel: 3, effort: 3, next: 2, timing: 1, energy: 1}},
  {id: 'business', icon: '💼', title: 'Reputation & income', short: 'Reputation', asks: 'Would an employer, client or sponsor trust me more after this?',
    weights: {viewer: 2, credible: 3, accuracy: 3, original: 3, value: 2, next: 1, demand: 1}},
];
