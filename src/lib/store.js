// Browser-only storage, share links and export. Storage access is wrapped so private windows still work.
import {CRITERIA, SECTIONS} from '../data/criteria.js';
import {fmt} from './scoring.js';
import {diagnose, scriptStats} from './checks.js';

const KEY = 'youtube-video-evaluator:v1';
const POST = ['impressions', 'ctr', 'intro', 'avp', 'usualCtr', 'usualAvp'];
export const newId = () => Math.random().toString(36).slice(2, 10);
const blankPackage = () => ({title: '', thumbText: '', image: ''});

export function blankVideo(name = 'Untitled video') {
  return {id: newId(), name, idea: '', viewer: '', scores: {}, evidence: {}, notes: {}, thoughts: '',
    packages: [blankPackage(), blankPackage(), blankPackage()], pick: 0, script: '', wpm: 150, post: {}, updated: Date.now()};
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const image = (v) => (typeof v === 'string' && v.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '');

export function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const base = blankVideo();
  const scores = {}, evidence = {}, notes = {}, post = {};
  for (const c of CRITERIA) {
    const v = Number(r.scores?.[c.id]);
    if (Number.isInteger(v) && v >= 1 && v <= 5) {
      scores[c.id] = v;
      if (r.evidence?.[c.id]) evidence[c.id] = true;
    }
    if (str(r.notes?.[c.id], 2000)) notes[c.id] = str(r.notes[c.id], 2000);
  }
  for (const k of POST) if (['string', 'number'].includes(typeof r.post?.[k])) post[k] = String(r.post[k]).slice(0, 20);
  const wpm = Number(r.wpm);
  return {
    id: str(r.id, 40) || base.id, name: str(r.name, 120) || base.name, idea: str(r.idea, 500), viewer: str(r.viewer, 500),
    thoughts: str(r.thoughts, 10000), scores, evidence, notes, post,
    packages: [0, 1, 2].map((i) => ({title: str(r.packages?.[i]?.title, 200), thumbText: str(r.packages?.[i]?.thumbText, 100), image: image(r.packages?.[i]?.image)})),
    pick: [0, 1, 2].includes(r.pick) ? r.pick : 0,
    script: str(r.script, 60000), wpm: wpm >= 60 && wpm <= 300 ? wpm : 150, updated: Number(r.updated) || Date.now(),
  };
}

export function loadState() {
  try {
    const d = JSON.parse(window.localStorage.getItem(KEY));
    if (!Array.isArray(d?.videos) || !d.videos.length) return null;
    return {videos: d.videos.map(normalize), activeId: d.activeId};
  } catch {
    return null;
  }
}
export function saveState(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

// Share links: the video is deflated into the URL hash, which browsers never send to a server.
const toB64 = (bytes) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

// Images, the script and published results stay private, so they are left out of links.
export async function encodeShare(v) {
  const {id, updated, script, post, ...rest} = v;
  const slim = {...rest, packages: v.packages.map(({title, thumbText}) => ({title, thumbText}))};
  return toB64(await pipe(new TextEncoder().encode(JSON.stringify(slim)), new CompressionStream('deflate-raw')));
}
export async function decodeShare(s) {
  try {
    return normalize({...JSON.parse(new TextDecoder().decode(await pipe(fromB64(s), new DecompressionStream('deflate-raw')))), id: newId()});
  } catch {
    return null;
  }
}

export function toMarkdown(v, r) {
  const cell = (s) => (s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const L = [`# ${v.name}`, ''];
  if (v.idea) L.push(`**Idea:** ${v.idea}`, '');
  if (v.viewer) L.push(`**Viewer:** ${v.viewer}`, '');
  L.push(`**Overall:** ${fmt(r.overall)} / 5 · **Verdict:** ${r.verdict ? r.verdict.label : 'Not enough scores yet'}`);
  if (r.weakest) L.push(`**Weakest link:** ${r.weakest.title} (${fmt(r.weakest.score)})`);
  L.push(`**Coverage:** ${r.scoredCount}/${r.total} · **Evidence-backed:** ${Math.round(r.confidence * 100)}%`, '');
  r.warnings.forEach((w) => L.push(`> ⚠️ ${w}`, ''));
  const packs = v.packages.map((p, i) => ({...p, i})).filter((p) => p.title || p.thumbText);
  if (packs.length) L.push('## Titles & thumbnails', '', ...packs.map((p) => `- ${p.i === v.pick ? '⭐ ' : ''}**${p.title || '(no title)'}**${p.thumbText ? ` · thumbnail: “${p.thumbText}”` : ''}`), '');
  for (const s of SECTIONS) {
    L.push(`## ${s.id}. ${s.title}: ${fmt(r.sections.find((x) => x.id === s.id).score)}`, '', '| Criterion | Score | Evidence | Note |', '|---|---|---|---|');
    s.criteria.forEach((c) => L.push(`| ${c.label}${c.critical ? ' ★' : ''} | ${v.scores[c.id] || '–'} | ${v.evidence[c.id] ? '✔' : ''} | ${cell(v.notes[c.id])} |`));
    L.push('');
  }
  if (r.fixNext.length) L.push('## Fix next', '', ...r.fixNext.map((c) => `- **${c.label}** (${c.reason}): ${c.test}`), '');
  if (v.script.trim()) {
    const st = scriptStats(v.script, v.wpm, v.packages[v.pick].title);
    L.push('## Script check', '', `${st.count} words · about ${st.minutes.toFixed(1)} min at ${v.wpm} wpm`, '', ...st.checks.map((c) => `- ${c.ok ? '✅' : '⚠️'} ${c.text}`), '');
  }
  const d = diagnose(v.post);
  if (d) L.push('## After publishing', '', `**${d.head}.** ${d.advice}`, '', ...d.stages.map((s) => `- ${s.label}: ${s.value}`), '');
  if (v.thoughts) L.push('## Notes', '', v.thoughts, '');
  L.push('_★ = critical · 1 = very weak, 5 = very strong_');
  return L.join('\n');
}

export function download(filename, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], {type}));
  const a = Object.assign(document.createElement('a'), {href: url, download: filename});
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video';
