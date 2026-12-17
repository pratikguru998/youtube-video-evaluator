import {useCallback, useEffect, useState} from 'react';
import {blankVideo, decodeShare, loadState, saveState} from './store.js';

// Holds every saved video plus the active one. Hydrates from localStorage (and an
// optional #share= link) after mount, so the static HTML renders without storage.
export default function useVideos({acceptShare = false} = {}) {
  const [state, setState] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let s = loadState();
    if (!s) {
      const first = blankVideo('My first video');
      s = {videos: [first], activeId: first.id};
    }
    if (!s.videos.some((i) => i.id === s.activeId)) s.activeId = s.videos[0].id;
    setState(s);
    const m = acceptShare && window.location.hash.match(/^#share=(.+)$/);
    if (m) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      decodeShare(m[1]).then((shared) => {
        if (!shared) {
          setNotice('That share link could not be read.');
          return;
        }
        shared.name = `${shared.name} (shared)`;
        setState((cur) => ({videos: [...cur.videos, shared], activeId: shared.id}));
        setNotice(`Imported shared video “${shared.name}”. It is now saved in this browser.`);
      });
    }
  }, [acceptShare]);

  useEffect(() => {
    if (state && !saveState(state)) setNotice('Your browser blocked storage or it is full, so recent changes will not survive a reload. Use Backup JSON to keep them, or remove some thumbnails.');
  }, [state]);

  const active = state ? state.videos.find((i) => i.id === state.activeId) : null;

  const updateActive = useCallback((fn) => {
    setState((s) => ({
      ...s,
      videos: s.videos.map((i) => (i.id === s.activeId ? {...i, ...(typeof fn === 'function' ? fn(i) : fn), updated: Date.now()} : i)),
    }));
  }, []);

  const addVideo = useCallback((video) => setState((s) => ({videos: [...s.videos, video], activeId: video.id})), []);
  const select = useCallback((id) => setState((s) => ({...s, activeId: id})), []);
  const remove = useCallback((id) => setState((s) => {
    const videos = s.videos.filter((i) => i.id !== id);
    if (!videos.length) videos.push(blankVideo('My first video'));
    return {videos, activeId: s.activeId === id ? videos[0].id : s.activeId};
  }), []);
  const replaceAll = useCallback((videos) => setState({videos, activeId: videos[0].id}), []);

  return {state, active, notice, setNotice, updateActive, addVideo, select, remove, replaceAll};
}
