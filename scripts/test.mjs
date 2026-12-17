import assert from 'node:assert/strict';
import {CRITERIA, SECTIONS, SOURCES, CRITERION_BY_ID} from '../src/data/criteria.js';
import {LENSES} from '../src/data/lenses.js';
import {EXAMPLE, WEAK_EXAMPLE} from '../src/data/examples.js';
import {evaluate} from '../src/lib/scoring.js';
import {diagnose, scriptStats, titleChecks} from '../src/lib/checks.js';
import {decodeShare, encodeShare, normalize, toMarkdown} from '../src/lib/store.js';

const all = (v) => Object.fromEntries(CRITERIA.map((c) => [c.id, v]));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

// Model integrity
assert.equal(CRITERIA.length, 21);
assert.equal(new Set(CRITERIA.map((c) => c.id)).size, 21);
assert.equal(SECTIONS.reduce((a, s) => a + s.weight, 0), 100);
assert.ok(SECTIONS.every((s) => s.criteria.filter((c) => c.critical).length === 1));
CRITERIA.forEach((c) => assert.ok(c.source === null || SOURCES[c.source], c.id));
LENSES.forEach((l) => Object.keys(l.weights).forEach((id) => assert.ok(CRITERION_BY_ID[id], id)));

// Scoring
assert.equal(evaluate().verdict, null);
let r = evaluate(all(5), all(true));
assert.equal(r.overall, 5); assert.equal(r.verdict.key, 'make'); assert.equal(r.warnings.length, 0); assert.equal(r.fixNext.length, 0);
r = evaluate({demand: 5, viewer: 1, hook: 2}); // A = (15+3)/6 = 3, C = 2, equal section weights
near(r.sections[0].score, 3); near(r.overall, 2.5); assert.equal(r.weakest.id, 'C'); assert.equal(r.verdict, null);
r = evaluate({demand: 5, payoff: 1}); near(r.overall, (5 * 25 + 1 * 15) / 40);
for (const c of CRITERIA.filter((x) => x.critical)) {
  r = evaluate({...all(5), [c.id]: 2}, all(true));
  assert.equal(r.verdict.key, 'rework'); assert.equal(r.fixNext[0].id, c.id); assert.equal(r.weakest.id, c.section);
}
assert.equal(evaluate({...all(1)}, all(true)).verdict.key, 'drop'); // knockout never raises a verdict
assert.equal(evaluate(EXAMPLE.scores, EXAMPLE.evidence).verdict.key, 'make');
assert.notEqual(evaluate(WEAK_EXAMPLE.scores, {}).verdict.key, 'make');

// Titles
const bad = (t, x) => titleChecks(t, x).filter((c) => !c.ok).map((c) => c.text).join(' | ');
assert.equal(bad('I Quit Every To-Do App for 30 Days', 'just paper'), '');
assert.match(bad('Episode 4: hello'), /episode number/);
assert.equal(bad('Day one at my new job'), '');
assert.match(bad('THIS WILL BLOW your mind'.replace('mind', 'MIND')), /ALL CAPS/);
assert.match(bad('My best productivity tips', 'productivity'), /repeats the title: productivity/);
assert.match(bad('x'.repeat(101)), /limit is 100/);
assert.deepEqual(titleChecks('  '), []);

// Script
let s = scriptStats(WEAK_EXAMPLE.script, 150, WEAK_EXAMPLE.packages[0].title);
assert.ok(s.checks.filter((c) => !c.ok).length >= 3, JSON.stringify(s.checks));
s = scriptStats(EXAMPLE.script, 150, EXAMPLE.packages[0].title);
assert.deepEqual(s.checks.filter((c) => !c.ok), []);
assert.equal(scriptStats(Array(300).fill('word').join(' '), 150).minutes, 2);
assert.equal(scriptStats(Array(300).fill('word').join(' '), 150).hook.split(' ').length, 75);
assert.equal(scriptStats('').count, 0);

// Diagnosis names the first broken stage
assert.equal(diagnose({}), null); assert.equal(diagnose({ctr: 'abc'}), null);
assert.match(diagnose({ctr: '1.5', intro: '70', avp: '50'}).head, /do not choose/);
assert.match(diagnose({ctr: '8%', intro: '30'}).head, /leave early/);
assert.match(diagnose({ctr: '6', intro: '65', avp: '20', usualAvp: '40'}).head, /middle/);
assert.match(diagnose({impressions: '50,000', ctr: '6', intro: '65', avp: '45'}).head, /healthy/);
assert.match(diagnose({impressions: '200', ctr: '6', intro: '65', avp: '45'}).advice, /Wait/);
assert.equal(diagnose({ctr: '4', usualCtr: '8'}).section, 'B');
assert.match(diagnose({ctr: '4'}).advice, /remaining/);

// Storage: hostile input is cleaned, and share links leave out private parts
const n = normalize({scores: {demand: 9, viewer: '4', nope: 3}, evidence: {demand: true}, pick: 7, wpm: 9999, script: 5, packages: [{image: 'data:image/svg+xml;base64,AAAA', title: 'T'}]});
assert.deepEqual(n.scores, {viewer: 4}); assert.deepEqual(n.evidence, {}); assert.equal(n.pick, 0); assert.equal(n.wpm, 150); assert.equal(n.script, ''); assert.equal(n.packages[0].image, ''); assert.equal(n.packages.length, 3);
assert.ok(normalize(null).id);
const v = normalize({...WEAK_EXAMPLE, name: 'Ünïcode 🎬'});
const back = await decodeShare(await encodeShare(v));
assert.equal(back.name, v.name); assert.deepEqual(back.scores, v.scores); assert.equal(back.script, ''); assert.deepEqual(back.post, {});
assert.equal(await decodeShare('garbage!'), null);
assert.match(toMarkdown(v, evaluate(v.scores, v.evidence)), /## After publishing/);
console.log('all tests passed');
