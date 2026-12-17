// Text heuristics for titles, scripts and published results. They flag things to look at; they never score.
export const words = (s) => (s || '').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’+#.-]*/gu) || [];
const STOP = new Set('a an the and or but to of in on for with my your i it is are was be this that how what why when you we me at by from as do does did not no into out so if'.split(' '));
export const keywords = (s) => [...new Set(words(s).map((w) => w.replace(/['’.]+.*$/, '')).filter((w) => w.length > 2 && !STOP.has(w)))];
const overlaps = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

export const TITLE_MAX = 100; // YouTube's hard limit
export const TITLE_SAFE = 60; // rule of thumb before truncation

export function titleChecks(title, thumbText = '') {
  const t = (title || '').trim();
  if (!t) return [];
  const caps = (t.match(/\b[A-Z]{4,}\b/g) || []).length;
  const emoji = (t.match(/\p{Extended_Pictographic}/gu) || []).length;
  const dup = keywords(thumbText).filter((w) => keywords(t).some((k) => overlaps(k, w)));
  const out = [
    {ok: t.length <= TITLE_SAFE, text: t.length > TITLE_MAX ? `${t.length} characters. YouTube’s limit is ${TITLE_MAX}.` : t.length <= TITLE_SAFE ? `${t.length} characters, short enough to show in most places` : `${t.length} characters. The end may be cut off, so check the key words come first.`},
    {ok: !/^\s*(ep(isode)?|part|#|vlog|day)\s*\.?\s*\d+/i.test(t), text: /^\s*(ep(isode)?|part|#|vlog|day)\s*\.?\s*\d+/i.test(t) ? 'Starts with an episode number. Move it to the end.' : 'Does not open with an episode number'},
    {ok: caps <= 2, text: caps <= 2 ? 'Capitals used sparingly' : `${caps} words in ALL CAPS. Keep one or two at most.`},
  ];
  if (emoji > 1) out.push({ok: false, text: `${emoji} emoji. Use them sparingly.`});
  if (thumbText.trim()) {
    out.push({ok: !dup.length, text: dup.length ? `Thumbnail repeats the title: ${dup.join(', ')}` : 'Thumbnail text adds something new'});
    const n = words(thumbText).length;
    out.push({ok: n <= 5, text: n <= 5 ? `${n} thumbnail word${n === 1 ? '' : 's'}` : `${n} thumbnail words. Aim for 5 or fewer.`});
  }
  return out;
}

const FILLER = /\b(welcome back|welcome to (my|the|this)|hey (guys|everyone|everybody)|hi (guys|everyone)|hello (guys|everyone|and)|my name is|before we (start|begin|get started)|in (today['’]s|this) video)\b/i;
const ASK = /\b(subscribe|hit (that|the) (like|bell)|smash|like button|sponsor(ed|s)?)\b/i;

export function scriptStats(script, wpm = 150, title = '') {
  const tokens = (script || '').trim().split(/\s+/).filter(Boolean);
  const rate = Math.min(300, Math.max(60, Number(wpm) || 150));
  const hookLen = Math.round(rate / 2);
  const hook = tokens.slice(0, hookLen).join(' ');
  const rest = tokens.slice(hookLen).join(' ');
  const sentences = (script || '').split(/[.!?]+(?:\s|$)|\n+/).map((s) => s.trim()).filter(Boolean);
  const long = sentences.filter((s) => s.split(/\s+/).length > 28);
  const checks = [];
  if (tokens.length >= 20) {
    const filler = hook.match(FILLER);
    const ask = hook.match(ASK);
    const keys = keywords(title);
    const hookKeys = keywords(hook);
    const hit = keys.filter((k) => hookKeys.some((h) => overlaps(h, k)));
    checks.push({ok: !filler, text: filler ? `Opens with “${filler[0]}”. Start with the promise instead.` : 'No throat-clearing in the first 30 seconds'});
    checks.push({ok: !ask, text: ask ? `Asks for something (“${ask[0]}”) before giving anything` : 'No subscribe or sponsor ask in the first 30 seconds'});
    if (keys.length) checks.push({ok: hit.length > 0, text: hit.length ? `Hook picks up the title: ${hit.slice(0, 4).join(', ')}` : 'Nothing from your title appears in the first 30 seconds. Viewers may think they clicked the wrong video.'});
    checks.push({ok: /\byou(r|['’]re|['’]ll)?\b/i.test(hook), text: /\byou(r|['’]re|['’]ll)?\b/i.test(hook) ? 'Speaks to the viewer (“you”)' : 'Never says “you” in the hook. Is it clear who this is for?'});
    checks.push({ok: long.length === 0, text: long.length ? `${long.length} sentence${long.length === 1 ? ' is' : 's are'} over 28 words and hard to say aloud` : 'Sentences are short enough to say aloud'});
  }
  return {count: tokens.length, minutes: tokens.length / rate, hook, rest, checks, long};
}

const num = (v) => {
  const s = String(v ?? '').replace(/[,%\s]/g, '');
  const n = s === '' ? NaN : Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

// Reads the published numbers in viewer order and names the first stage that breaks.
export function diagnose(p = {}) {
  const impressions = num(p.impressions), ctr = num(p.ctr), intro = num(p.intro), avp = num(p.avp);
  const uCtr = num(p.usualCtr), uAvp = num(p.usualAvp);
  if ([ctr, intro, avp].every((v) => v == null)) return null;
  const tooEarly = impressions != null && impressions < 1000;
  const stage = (id, label, value, state, detail) => ({id, label, value, state, detail});
  const ctrState = ctr == null ? 'none' : uCtr ? (ctr >= uCtr * 0.9 ? 'good' : 'bad') : ctr < 2 ? 'bad' : ctr > 10 ? 'good' : 'ok';
  const introState = intro == null ? 'none' : intro >= 50 ? 'good' : 'bad';
  const avpState = avp == null ? 'none' : uAvp ? (avp >= uAvp * 0.9 ? 'good' : 'bad') : 'ok';
  const stages = [
    stage('click', 'Chose it (CTR)', ctr == null ? '–' : `${ctr}%`, ctrState, uCtr ? `Your usual: ${uCtr}%` : 'Half of all channels and videos range from 2% to 10%'),
    stage('intro', 'Still there at 0:30', intro == null ? '–' : `${intro}%`, introState, 'YouTube lists 50% or more as above typical'),
    stage('watch', 'Average % viewed', avp == null ? '–' : `${avp}%`, avpState, uAvp ? `Your usual: ${uAvp}%` : 'Compare with your own videos of similar length'),
  ];
  let head, advice, section;
  if (ctrState === 'bad') {
    section = 'B'; head = 'People see it but do not choose it';
    advice = 'Change the title and thumbnail first. Offer a clearer or more specific promise, and A/B test up to three versions in YouTube Studio.';
    if (introState === 'good') advice += ' Your opening holds people, so the video itself is probably fine.';
  } else if (introState === 'bad') {
    section = 'C'; head = 'They click, then leave early';
    advice = 'The opening does not match what they expected. Make the title and thumbnail more accurate, or trim the start in the YouTube Studio editor. Open the next video on the promise itself.';
  } else if (avpState === 'bad') {
    section = 'C'; head = 'The start works but the middle sags';
    advice = 'Open the retention graph and find the dips. Cut or tighten those kinds of section next time, and bring your top moment earlier.';
  } else if (tooEarly) {
    section = null; head = 'Nothing looks broken so far'; advice = 'Wait for more impressions before changing anything.';
  } else if ([ctr, intro, avp].some((v) => v == null)) {
    section = null; head = 'No problem in the numbers you entered'; advice = 'Fill in the remaining numbers to check the whole journey.';
  } else {
    section = 'A'; head = 'Clicks and retention look healthy';
    advice = 'If views are still low, the limit is more likely topic interest, competition or season than the video itself. Make a follow-up for the same viewer on a broader topic.';
  }
  return {stages, head, advice, section, tooEarly};
}
