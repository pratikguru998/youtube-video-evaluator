import React from 'react';
import {diagnose} from '../../lib/checks.js';

const FIELDS = [
  ['impressions', 'Impressions', 'Reach tab'], ['ctr', 'Click-through rate %', 'Reach tab'],
  ['intro', 'Still watching at 0:30 %', 'Audience retention report'], ['avp', 'Average % viewed', 'Engagement tab'],
  ['usualCtr', 'Your usual CTR %', 'Optional, makes the diagnosis fairer'], ['usualAvp', 'Your usual average % viewed', 'Optional, for videos of similar length'],
];

export function Diagnosis({d, onJump}) {
  return (
    <div className="ie-card">
      <ol className="yv-funnel">
        {d.stages.map((s) => (
          <li key={s.id}><span className="ie-small">{s.label}</span><b className={`t-${s.state}`}>{s.value}</b><span className="ie-small">{s.detail}</span></li>
        ))}
      </ol>
      <h3>{d.head}</h3>
      <p>{d.advice}</p>
      {d.tooEarly && <div className="ie-warn">Fewer than 1,000 impressions, so these percentages can still swing a lot. The cut-off is a rule of thumb.</div>}
      {d.section && onJump && <button type="button" className="ie-btn no-print" onClick={() => onJump(d.section)}>Review those criteria →</button>}
    </div>
  );
}

export default function Results({video, update, onJump}) {
  const d = diagnose(video.post);
  return (
    <>
      <div className="ie-card">
        <h2 className="ie-h2">📈 What really happened?</h2>
        <p>After publishing, copy these numbers from YouTube Studio. The tool finds the first stage that breaks, so you fix the cause and not the symptom.</p>
        <div className="yv-fields">
          {FIELDS.map(([k, label, hint]) => (
            <label key={k} className="ie-field"><span>{label}</span>
              <input className="ie-input" inputMode="decimal" value={video.post[k] || ''} onChange={(e) => update((v) => ({post: {...v.post, [k]: e.target.value}}))} />
              <small className="ie-small">{hint}</small></label>
          ))}
        </div>
      </div>
      {d ? <Diagnosis d={d} onJump={onJump} /> : <div className="ie-empty">Enter at least one percentage to get a diagnosis.</div>}
    </>
  );
}
