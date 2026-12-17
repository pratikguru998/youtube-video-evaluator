import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {evaluate, fmt, toneFor} from '../lib/scoring.js';
import useVideos from '../lib/useVideos.js';
import RadarChart from '../components/evaluator/RadarChart.js';

const COLORS = ['#4f46e5', '#e11d48', '#059669', '#d97706'];
const Cell = ({v}) => <td><span className={`ie-badge t-${toneFor(v)}`}>{fmt(v)}</span></td>;

function Compare() {
  const {state, select} = useVideos();
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (state && !picked) setPicked([...state.videos].sort((a, b) => b.updated - a.updated).slice(0, 4).map((v) => v.id));
  }, [state, picked]);
  if (!state || !picked) return <div className="ie-loading">Loading your videos…</div>;
  if (state.videos.length < 2) return <div className="ie-empty">Save at least two videos to compare them. <Link to="/">Back to the evaluator</Link></div>;

  const rows = picked.map((id) => state.videos.find((v) => v.id === id)).filter(Boolean).map((v) => ({v, r: evaluate(v.scores, v.evidence)}))
    .sort((a, b) => (b.r.overall ?? 0) - (a.r.overall ?? 0));
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 4 ? p : [...p, id]));
  const first = rows[0]?.r;
  const line = (label, f) => <tr><th>{label}</th>{rows.map(({v, r}) => <td key={v.id} className="ie-small">{f(r, v)}</td>)}</tr>;
  return (
    <>
      <div className="ie-card">
        <h3>Pick up to 4 videos</h3>
        <div className="ie-picks">
          {state.videos.map((v) => (
            <label key={v.id} className={`ie-pick${picked.includes(v.id) ? ' on' : ''}`}>
              <input type="checkbox" checked={picked.includes(v.id)} disabled={!picked.includes(v.id) && picked.length >= 4} onChange={() => toggle(v.id)} />{v.name}
            </label>
          ))}
        </div>
      </div>
      {first && (
        <>
          <div className="ie-compare-grid">
            {[['Viewer journey', 'sections', (x) => x.short], ['Perspectives', 'lenses', (x) => x.short]].map(([title, key, short]) => (
              <div className="ie-card" key={key}>
                <h3>{title}</h3>
                <RadarChart axes={first[key].map((x) => ({label: x.title, short: short(x)}))} series={rows.map(({v, r}, k) => ({name: v.name, values: r[key].map((x) => x.score), color: COLORS[k]}))} />
                <div className="ie-legend-row">{rows.map(({v}, k) => <span key={v.id}><span className="ie-swatch" style={{background: COLORS[k]}} />{v.name}</span>)}</div>
              </div>
            ))}
          </div>
          <div className="ie-card ie-table-wrap">
            <table className="ie-table">
              <thead><tr><td />{rows.map(({v}, k) => <th key={v.id}><span className="ie-swatch" style={{background: COLORS[k]}} /><Link to="/" onClick={() => select(v.id)}>{v.name}</Link></th>)}</tr></thead>
              <tbody>
                <tr><th>Overall</th>{rows.map(({v, r}) => <Cell key={v.id} v={r.overall} />)}</tr>
                <tr><th>Verdict</th>{rows.map(({v, r}) => <td key={v.id} className={`ie-vtext t-${r.verdict?.tone || 'none'}`}>{r.verdict?.label || '–'}</td>)}</tr>
                {line('Weakest link', (r) => r.weakest?.title || '–')}
                {line('Scored', (r) => `${r.scoredCount}/${r.total}`)}
                {line('Evidence-backed', (r) => `${Math.round(r.confidence * 100)}%`)}
                <tr className="ie-table-sep"><th colSpan={rows.length + 1}>Viewer journey</th></tr>
                {first.sections.map((s, i) => <tr key={s.id}><th>{s.icon} {s.title}</th>{rows.map(({v, r}) => <Cell key={v.id} v={r.sections[i].score} />)}</tr>)}
                <tr className="ie-table-sep"><th colSpan={rows.length + 1}>Perspectives</th></tr>
                {first.lenses.map((l, i) => <tr key={l.id}><th>{l.icon} {l.title}</th>{rows.map(({v, r}) => <Cell key={v.id} v={r.lenses[i].score} />)}</tr>)}
                <tr className="ie-table-sep"><th colSpan={rows.length + 1}>Risks</th></tr>
                {line('Red flags', (r) => r.redFlags.map((c) => c.label).join(', ') || '–')}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

export default function ComparePage() {
  return (
    <Layout title="Compare videos" description="Compare up to four video ideas side by side.">
      <header className="ie-hero ie-hero-sm"><div className="container"><h1>⚖️ Which video should you make first?</h1><p>Compare up to four saved videos. The strongest is on the left.</p></div></header>
      <main className="container ie-container"><Compare /></main>
    </Layout>
  );
}
