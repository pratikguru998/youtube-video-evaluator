import React, {useRef} from 'react';
import Link from '@docusaurus/Link';
import {blankVideo, download, encodeShare, newId, normalize, slug, toMarkdown} from '../../lib/store.js';
import {EXAMPLE, WEAK_EXAMPLE} from '../../data/examples.js';

async function copy(text) {
  try {
    // Some browsers leave the promise pending when permission is not granted; give up after 2s.
    await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 2000))]);
    return true;
  } catch {
    return false;
  }
}

export default function VideoManager({videos, active, r, actions, setNotice}) {
  const fileRef = useRef(null);
  const {addVideo, select, remove, replaceAll} = actions;
  const share = async () => {
    if (typeof CompressionStream === 'undefined') return setNotice('This browser is too old for share links. Use Backup JSON instead.');
    const url = `${window.location.origin}${window.location.pathname}#share=${await encodeShare(active)}`;
    return setNotice((await copy(url)) ? 'Share link copied. It contains your scores, notes and titles, but not your script, images or results.' : `Copy this link: ${url}`);
  };
  const copyMd = async () => setNotice((await copy(toMarkdown(active, r))) ? 'Report copied as Markdown.' : 'Clipboard blocked. Use “Download .md” instead.');
  const importJson = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const list = Array.isArray(data) ? data : data?.videos;
      if (!Array.isArray(list) || !list.length) throw new Error('empty');
      replaceAll([...videos, ...list.map((v) => ({...normalize(v), id: newId()}))]);
      setNotice(`Added ${list.length} video${list.length === 1 ? '' : 's'} from the backup.`);
    } catch {
      setNotice('That file is not a valid backup from this tool.');
    }
  };
  return (
    <div className="ie-card ie-manager no-print">
      <div className="ie-manager-row">
        <label className="ie-small" htmlFor="yv-pick">Video</label>
        <select id="yv-pick" className="ie-input ie-select" value={active.id} onChange={(e) => select(e.target.value)}>
          {videos.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <button type="button" className="ie-btn" onClick={() => addVideo(blankVideo(`Video ${videos.length + 1}`))}>＋ New</button>
        <button type="button" className="ie-btn" onClick={() => addVideo({...active, id: newId(), name: `${active.name} (copy)`, updated: Date.now()})}>⧉ Duplicate</button>
        <button type="button" className="ie-btn" onClick={() => addVideo({...normalize(EXAMPLE), id: newId()})}>✨ Strong example</button>
        <button type="button" className="ie-btn" onClick={() => addVideo({...normalize(WEAK_EXAMPLE), id: newId()})}>🥀 Weak example</button>
        <button type="button" className="ie-btn ie-btn-danger" onClick={() => window.confirm(`Delete “${active.name}” from this browser?`) && remove(active.id)}>🗑 Delete</button>
        {videos.length > 1 && <Link className="ie-btn" to="/compare">⚖️ Compare</Link>}
      </div>
      <div className="ie-manager-row">
        <span className="ie-small">Export</span>
        <button type="button" className="ie-btn" onClick={share}>🔗 Share link</button>
        <button type="button" className="ie-btn" onClick={copyMd}>📋 Copy Markdown</button>
        <button type="button" className="ie-btn" onClick={() => download(`${slug(active.name)}.md`, toMarkdown(active, r), 'text/markdown')}>⬇ Download .md</button>
        <button type="button" className="ie-btn" onClick={() => download('youtube-video-evaluator-backup.json', JSON.stringify({version: 1, videos}, null, 2), 'application/json')}>💾 Backup JSON</button>
        <button type="button" className="ie-btn" onClick={() => fileRef.current?.click()}>📂 Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importJson} />
      </div>
    </div>
  );
}
