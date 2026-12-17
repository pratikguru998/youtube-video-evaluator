import React, {useState} from 'react';
import {titleChecks} from '../../lib/checks.js';

export function CheckList({checks}) {
  return <ul className="yv-checks">{checks.map((c) => <li key={c.text} className={c.ok ? 'ok' : 'no'}><span aria-hidden="true">{c.ok ? '✓' : '!'}</span><span>{c.text}</span></li>)}</ul>;
}

// Shrink to 640×360 in the browser so it fits in local storage. Nothing is uploaded.
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const canvas = Object.assign(document.createElement('canvas'), {width: 640, height: 360});
  const ctx = canvas.getContext('2d');
  const k = Math.max(640 / bmp.width, 360 / bmp.height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 640, 360);
  ctx.drawImage(bmp, (640 - bmp.width * k) / 2, (360 - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function Thumb({p, grey}) {
  const text = p.thumbText || 'Your thumbnail';
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const size = Math.min(13, 125 / longest); // shrink so the longest word fits on one line
  return (
    <span className={`yv-thumb${grey ? ' grey' : ''}`}>
      {p.image ? <img src={p.image} alt="" /> : <span className="yv-thumb-text" style={{fontSize: `${size}cqw`}}>{text}</span>}
      <span className="yv-time">10:24</span>
    </span>
  );
}

export function Previews({p, grey}) {
  const title = p.title || 'Your title goes here';
  return (
    <div className="yv-previews">
      {[['home', 'Home'], ['side', 'Up next'], ['tiny', 'Smallest']].map(([k, label]) => (
        <figure key={k} className={`yv-prev yv-${k}`}>
          <figcaption className="ie-small">{label}</figcaption>
          <div className="yv-card">
            <Thumb p={p} grey={grey} />
            <span className="yv-meta"><span className="yv-title">{title}</span><span className="ie-small">Your channel</span></span>
          </div>
        </figure>
      ))}
    </div>
  );
}

export default function Packaging({video, update, setNotice}) {
  const [grey, setGrey] = useState(false);
  const set = (i, patch) => update((v) => ({packages: v.packages.map((p, k) => (k === i ? {...p, ...patch} : p))}));
  const onFile = async (i, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const image = await shrink(file);
      set(i, {image});
    } catch {
      setNotice('That file could not be read as an image. Try a JPG or PNG.');
    }
  };
  return (
    <>
      <div className="ie-card">
        <div className="ie-card-head">
          <h2 className="ie-h2">🖼️ Title & thumbnail lab</h2>
          <label className="ie-small yv-inline"><input type="checkbox" checked={grey} onChange={(e) => setGrey(e.target.checked)} /> Greyscale contrast test</label>
        </div>
        <p className="ie-m0">Write three genuinely different versions and star your favourite. YouTube Studio can A/B test up to three, and it picks the winner by <b>watch time share</b>, not clicks. An honest promise beats a loud one.</p>
      </div>
      {video.packages.map((p, i) => {
        const checks = titleChecks(p.title, p.thumbText);
        return (
          <section key={i} className={`ie-card${video.pick === i ? ' yv-picked' : ''}`} aria-label={`Version ${i + 1}`}>
            <div className="ie-card-head">
              <h3>Version {'ABC'[i]}</h3>
              <button type="button" className="ie-btn" aria-pressed={video.pick === i} onClick={() => update({pick: i})}>{video.pick === i ? '⭐ Favourite' : '☆ Make favourite'}</button>
            </div>
            <div className="yv-pack">
              <div>
                <label className="ie-field yv-first"><span>Title</span>
                  <input className="ie-input" maxLength={200} value={p.title} placeholder="Put the most important words first" onChange={(e) => set(i, {title: e.target.value})} /></label>
                <label className="ie-field"><span>Words on the thumbnail</span>
                  <input className="ie-input" maxLength={100} value={p.thumbText} placeholder="0–5 words that the title does not say" onChange={(e) => set(i, {thumbText: e.target.value})} /></label>
                <div className="yv-file">
                  <label className="ie-btn">🖼 {p.image ? 'Replace image' : 'Add thumbnail image'}<input type="file" accept="image/*" className="yv-sr" onChange={(e) => onFile(i, e)} /></label>
                  {p.image && <button type="button" className="ie-btn ie-btn-danger" onClick={() => set(i, {image: ''})}>Remove</button>}
                </div>
                {checks.length > 0 && <CheckList checks={checks} />}
              </div>
              <Previews p={p} grey={grey} />
            </div>
          </section>
        );
      })}
    </>
  );
}
