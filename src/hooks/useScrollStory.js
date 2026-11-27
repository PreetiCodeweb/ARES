import { useEffect, useState } from 'react';

/** Track scroll progress (0–1) and the most visible chapter inside a scroller. */
export function useScrollStory(rootRef, ids) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onScroll = () => {
      const max = Math.max(1, root.scrollHeight - root.clientHeight);
      setProgress(Math.min(1, Math.max(0, root.scrollTop / max)));
    };
    onScroll();
    root.addEventListener('scroll', onScroll, { passive: true });
    const obs = new IntersectionObserver((entries) => {
      const vis = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (vis?.target?.id) setActive(vis.target.id);
    }, { root, threshold: [0.25, 0.45, 0.7], rootMargin: '-18% 0px -42% 0px' });
    ids.forEach((id) => {
      const el = root.querySelector(`#${id}`);
      if (el) obs.observe(el);
    });
    return () => {
      root.removeEventListener('scroll', onScroll);
      obs.disconnect();
    };
  }, [ids]);

  return { progress, active };
}
