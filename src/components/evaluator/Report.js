import React from 'react';
import RadarChart from './RadarChart.js';
import {FixNext, Journey, Lenses, Meter, Verdict} from './Summary.js';
import {CheckList, Previews} from './Packaging.js';
import {Diagnosis} from './Results.js';
import {diagnose, scriptStats, titleChecks} from '../../lib/checks.js';

export default function Report({video, r, goTo, onJump}) {
  const p = video.packages[video.pick];
  const s = scriptStats(video.script, video.wpm, p.title);
  const d = diagnose(video.post);
  const Edit = ({tab}) => <button type="button" className="ie-link no-print" onClick={() => goTo(tab)}>edit →</button>;
  return (
    <div className="ie-report">
      <div className="ie-card">
        <h2 className="ie-h2">{video.name}</h2>
        {video.idea && <p>{video.idea}</p>}
        {video.viewer && <p className="ie-small">🎯 {video.viewer}</p>}
        <Verdict r={r} />
        <Journey r={r} onJump={onJump} />
        {r.weakest && <p className="ie-small yv-weakline">Weakest link: <b>{r.weakest.title}</b></p>}
        <div className="ie-grid-2 yv-m0"><Meter label={`Scored · ${r.scoredCount}/${r.total}`} value={r.coverage} /><Meter label="Evidence-backed" value={r.confidence} /></div>
        {r.warnings.map((w) => <div key={w} className="ie-warn">⚠️ {w}</div>)}
      </div>
      <div className="ie-grid-2">
        <FixNext r={r} />
        <div className="ie-card">
          <div className="ie-card-head"><h3>Viewer journey</h3><Edit tab="scorecard" /></div>
          <RadarChart axes={r.sections.map((x) => ({label: x.title, short: x.short}))} series={[{name: video.name, values: r.sections.map((x) => x.score), color: 'var(--ifm-color-primary)'}]} />
        </div>
      </div>
      <Lenses r={r} />
      {(p.title || p.image || p.thumbText) && (
        <div className="ie-card">
          <div className="ie-card-head"><h3>🖼️ Favourite title & thumbnail</h3><Edit tab="package" /></div>
          <div className="yv-pack"><CheckList checks={titleChecks(p.title, p.thumbText)} /><Previews p={p} /></div>
        </div>
      )}
      {s.checks.length > 0 && (
        <div className="ie-card">
          <div className="ie-card-head"><h3>⏱️ Hook · {s.count} words, about {Math.max(1, Math.round(s.minutes))} min</h3><Edit tab="script" /></div>
          <blockquote className="yv-hook">{s.hook}{s.rest && ' …'}</blockquote>
          <CheckList checks={s.checks} />
        </div>
      )}
      {d && <><div className="ie-card-head"><h3>📈 After publishing</h3><Edit tab="results" /></div><Diagnosis d={d} /></>}
      {video.thoughts && <div className="ie-card"><h3>Notes</h3><p className="ie-pre">{video.thoughts}</p></div>}
    </div>
  );
}
