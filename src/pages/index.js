import React, {useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {SECTIONS} from '../data/criteria.js';
import {evaluate} from '../lib/scoring.js';
import useVideos from '../lib/useVideos.js';
import SectionCard from '../components/evaluator/SectionCard.js';
import Summary from '../components/evaluator/Summary.js';
import VideoManager from '../components/evaluator/VideoManager.js';
import Packaging from '../components/evaluator/Packaging.js';
import Script from '../components/evaluator/Script.js';
import Results from '../components/evaluator/Results.js';
import Report from '../components/evaluator/Report.js';

const TABS = [
  {id: 'scorecard', label: '📝 Scorecard'},
  {id: 'package', label: '🖼️ Title & thumbnail'},
  {id: 'script', label: '⏱️ Hook & script'},
  {id: 'results', label: '📈 After publishing'},
  {id: 'report', label: '📊 Report'},
];

function Evaluator() {
  const store = useVideos({acceptShare: true});
  const {state, active, notice, setNotice, updateActive} = store;
  const [tab, setTab] = useState('scorecard');
  const r = useMemo(() => (active ? evaluate(active.scores, active.evidence) : null), [active]);
  if (!active) return <div className="ie-loading">Loading your videos…</div>;

  const goTo = (id) => {
    setTab(id);
    document.querySelector('.ie-tabs')?.scrollIntoView({block: 'start'});
  };
  const jump = (section) => {
    setTab('scorecard');
    setTimeout(() => document.getElementById(`section-${section}`)?.scrollIntoView({behavior: 'smooth', block: 'start'}), 80);
  };
  const i = TABS.findIndex((t) => t.id === tab);

  return (
    <>
      {notice && (
        <div className="ie-notice no-print" role="status"><span>{notice}</span>
          <button type="button" className="ie-link" onClick={() => setNotice(null)} aria-label="Dismiss">✕</button></div>
      )}
      <VideoManager videos={state.videos} active={active} r={r} actions={store} setNotice={setNotice} />
      <nav className="ie-tabs no-print" aria-label="Steps">
        {TABS.map((t) => <button key={t.id} type="button" aria-current={tab === t.id ? 'step' : undefined} className={tab === t.id ? 'on' : ''} onClick={() => goTo(t.id)}>{t.label}</button>)}
      </nav>

      {tab === 'scorecard' && (
        <div className="ie-layout">
          <div className="ie-main">
            <div className="ie-card">
              <input className="ie-input ie-name" value={active.name} maxLength={120} aria-label="Video name" placeholder="Name your video" onChange={(e) => updateActive({name: e.target.value})} />
              <label className="ie-field"><span>The idea in one line</span>
                <input className="ie-input" value={active.idea} maxLength={500} placeholder="What happens, and what the viewer gets" onChange={(e) => updateActive({idea: e.target.value})} /></label>
              <label className="ie-field"><span>Who is it for?</span>
                <input className="ie-input" value={active.viewer} maxLength={500} placeholder="Someone who is trying to ___ but is stuck because ___" onChange={(e) => updateActive({viewer: e.target.value})} /></label>
              <div className="ie-legend">
                <span><b>1</b> very weak</span><span><b>3</b> uncertain / average</span><span><b>5</b> very strong</span><span><b>?</b> unknown</span>
                <span>Not sure? Score it 3 or leave it unknown. Tick <i>evidence</i> only when you have checked.</span>
              </div>
            </div>
            {SECTIONS.map((s) => <SectionCard key={s.id} section={s} summary={r.sections.find((x) => x.id === s.id)} video={active} update={updateActive} />)}
            <div className="ie-card">
              <h3>Notes</h3>
              <textarea className="ie-input" rows={5} aria-label="Notes" value={active.thoughts} placeholder="Research links, open questions, ideas for the next version…" onChange={(e) => updateActive({thoughts: e.target.value})} />
            </div>
          </div>
          <aside className="ie-side"><Summary r={r} onJump={jump} onOpenReport={() => goTo('report')} /></aside>
        </div>
      )}
      {tab === 'package' && <Packaging key={active.id} video={active} update={updateActive} setNotice={setNotice} />}
      {tab === 'script' && <Script video={active} update={updateActive} />}
      {tab === 'results' && <Results video={active} update={updateActive} onJump={jump} />}
      {tab === 'report' && <Report video={active} r={r} goTo={goTo} onJump={jump} />}

      <nav className="ie-stepnav no-print" aria-label="Previous and next step">
        {i > 0 ? <button type="button" className="ie-stepnav-btn" onClick={() => goTo(TABS[i - 1].id)}><span className="ie-small">← Back</span>{TABS[i - 1].label}</button> : <span />}
        {i < TABS.length - 1 && <button type="button" className="ie-stepnav-btn next" onClick={() => goTo(TABS[i + 1].id)}><span className="ie-small">Next →</span>{TABS[i + 1].label}</button>}
      </nav>
    </>
  );
}

export default function Home() {
  return (
    <Layout title="Score a video before you make it" description="Score a YouTube video idea on 21 criteria, test its title, thumbnail and hook, and find the weakest link before you film.">
      <header className="ie-hero no-print">
        <div className="container">
          <h1>Is this video worth making?</h1>
          <p>Viewers have to <b>want the topic</b>, <b>click</b>, <b>keep watching</b> and <b>be glad they did</b>. Score each step, find the weakest link and fix it before you film. <Link to="/docs/research">See the research behind it →</Link></p>
        </div>
      </header>
      <main className="container ie-container"><Evaluator /></main>
    </Layout>
  );
}
