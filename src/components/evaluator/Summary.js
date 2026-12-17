import React, {useState} from 'react';
import RadarChart from './RadarChart.js';
import LensPanel from './LensPanel.js';
import {fmt, toneFor} from '../../lib/scoring.js';

export function Meter({label, value, hint}) {
  const pct = Math.round(value * 100);
  return (
    <div className="ie-meter" title={hint}>
      <div className="ie-meter-top"><span>{label}</span><b>{pct}%</b></div>
      <div className="ie-bar"><div className="ie-bar-fill t-neutral" style={{width: `${pct}%`}} /></div>
    </div>
  );
}

// The viewer journey as a chain, with the weakest stage marked.
export function Journey({r, onJump}) {
  return (
    <ol className="yv-journey">
      {r.sections.map((s) => {
        const weak = r.weakest?.id === s.id;
        return (
          <li key={s.id}>
            <button type="button" className={`yv-stage${weak ? ' weak' : ''}`} onClick={() => onJump(s.id)} title={`${s.title}: go to these criteria`}>
              <span className="yv-stage-icon" aria-hidden="true">{s.icon}</span>
              <span className="yv-stage-name">{s.short}</span>
              <b className={`t-${toneFor(s.score)}`}>{fmt(s.score)}</b>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function Verdict({r}) {
  return (
    <div className="ie-overall">
      <div className={`ie-overall-num t-${toneFor(r.overall)}`}>{fmt(r.overall)}<small>/5</small></div>
      <div>
        <div className="ie-small">Overall score</div>
        {r.verdict ? (
          <div className={`ie-verdict t-${r.verdict.tone}`}>{r.verdict.label}{r.verdict.provisional && <span className="ie-prov"> (provisional)</span>}</div>
        ) : <div className="ie-verdict t-none">Score at least 5 criteria to get a verdict</div>}
      </div>
    </div>
  );
}

export function FixNext({r}) {
  return (
    <div className="ie-card">
      <h3>🔧 Fix next</h3>
      {r.fixNext.length ? (
        <ol className="ie-list ie-next">
          {r.fixNext.map((c) => (
            <li key={c.id}>
              <div><b>{c.label}</b> <span className={`ie-reason r-${c.reason.split(' ')[0].toLowerCase()}`}>{c.reason}</span></div>
              <div className="ie-small">{c.test}</div>
            </li>
          ))}
        </ol>
      ) : <p className="ie-small ie-m0">Nothing urgent left. Go and film it.</p>}
    </div>
  );
}

export function Lenses({r}) {
  return (
    <div className="ie-card">
      <h3>Four perspectives</h3>
      <p className="ie-small">The same scores, re-weighted for the question each side would ask.</p>
      <LensPanel lenses={r.lenses} />
    </div>
  );
}

export default function Summary({r, onJump, onOpenReport}) {
  const [view, setView] = useState('sections');
  const sec = view === 'sections';
  return (
    <div className="ie-summary">
      <div className="ie-card">
        <Verdict r={r} />
        <Journey r={r} onJump={onJump} />
        {r.weakest && <p className="ie-small yv-weakline">Weakest link: <b>{r.weakest.title}</b></p>}
        <Meter label={`Scored · ${r.scoredCount}/${r.total}`} value={r.coverage} hint="Share of criteria you have scored" />
        <Meter label="Evidence-backed" value={r.confidence} hint="Share of your scores ticked as backed by evidence" />
        {r.warnings.map((w) => <div key={w} className="ie-warn">⚠️ {w}</div>)}
        <button type="button" className="ie-btn ie-btn-primary ie-block no-print" onClick={onOpenReport}>📊 Open full report</button>
      </div>
      <FixNext r={r} />
      <div className="ie-card">
        <div className="ie-card-head">
          <h3>Shape of the video</h3>
          <div className="ie-seg">
            <button type="button" aria-pressed={sec} className={sec ? 'on' : ''} onClick={() => setView('sections')}>Journey</button>
            <button type="button" aria-pressed={!sec} className={sec ? '' : 'on'} onClick={() => setView('lenses')}>Perspectives</button>
          </div>
        </div>
        <RadarChart axes={sec ? r.sections.map((s) => ({label: s.title, short: s.short})) : r.lenses.map((l) => ({label: l.title, short: l.short}))}
          series={[{name: 'This video', values: (sec ? r.sections : r.lenses).map((s) => s.score), color: 'var(--ifm-color-primary)'}]} />
      </div>
      <Lenses r={r} />
    </div>
  );
}
