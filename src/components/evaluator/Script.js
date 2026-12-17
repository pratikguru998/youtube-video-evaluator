import React from 'react';
import {scriptStats} from '../../lib/checks.js';
import {CheckList} from './Packaging.js';

const clock = (min) => `${Math.floor(Math.round(min * 60) / 60)}:${String(Math.round(min * 60) % 60).padStart(2, '0')}`;

export default function Script({video, update}) {
  const title = video.packages[video.pick].title;
  const s = scriptStats(video.script, video.wpm, title);
  return (
    <>
      <div className="ie-card">
        <h2 className="ie-h2">⏱️ Hook & script check</h2>
        <p>Paste your script, or just the opening. The checks look at what is said in the first 30 seconds, which is the point YouTube reports as your intro.</p>
        <label className="ie-field"><span>Script</span>
          <textarea className="ie-input" rows={12} value={video.script} placeholder="Paste your script here…" onChange={(e) => update({script: e.target.value})} /></label>
        <label className="ie-field"><span>Speaking pace: {video.wpm} words per minute</span>
          <input type="range" min={100} max={220} step={5} value={video.wpm} className="yv-range" onChange={(e) => update({wpm: Number(e.target.value)})} /></label>
        <div className="ie-kpis yv-kpis3">
          <div className="ie-kpi"><span className="ie-small">Words</span><b>{s.count}</b></div>
          <div className="ie-kpi"><span className="ie-small">Spoken length</span><b>{clock(s.minutes)}</b></div>
          <div className="ie-kpi"><span className="ie-small">Checks passed</span><b>{s.checks.filter((c) => c.ok).length}<small>/{s.checks.length}</small></b></div>
        </div>
      </div>
      {s.count > 0 && (
        <div className="ie-grid-2">
          <div className="ie-card">
            <h3>Your first 30 seconds</h3>
            {title && <p className="ie-small">They clicked: <b>{title}</b></p>}
            <blockquote className="yv-hook">{s.hook}{s.rest && ' …'}</blockquote>
            <p className="ie-small ie-m0">Read it aloud. Would someone who clicked that title feel they are in the right place?</p>
          </div>
          <div className="ie-card">
            <h3>Checks</h3>
            {s.checks.length ? <CheckList checks={s.checks} /> : <p className="ie-small">Add at least 20 words to see the checks.</p>}
            {s.long.length > 0 && <details><summary className="ie-small">Show long sentences</summary><ul className="ie-small">{s.long.slice(0, 8).map((x, i) => <li key={i}>{x}</li>)}</ul></details>}
            <p className="ie-small">These are simple text rules. They cannot tell whether the hook is interesting, so they never change your score.</p>
          </div>
        </div>
      )}
    </>
  );
}
