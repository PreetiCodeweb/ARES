import { useEffect, useMemo, useRef } from 'react';
import { useMission } from '../context/MissionContext.jsx';
import { useLmst } from '../hooks/useClock.js';
import { useScrollStory } from '../hooks/useScrollStory.js';
import { STORY_CHAPTERS, STORY_HAZARDS, STORY_NAV, STORY_SITES } from '../data/storyData.js';
import { CraterScene } from './CraterScene.jsx';
import { Icon } from '../lib/icons.jsx';

const p2 = (n) => String(n).padStart(2, '0');
const IDS = ['hero', ...STORY_CHAPTERS.map((c) => c.id), 'enter'];

export function StoryBrief({ onDone }) {
  const { mission } = useMission();
  const t = useLmst(mission.coordinates.lon);
  const scroller = useRef(null);
  const { progress, active } = useScrollStory(scroller, IDS);
  const nav = useMemo(() => [{ id: 'hero', label: 'Open' }, ...STORY_CHAPTERS.map((c) => ({ id: c.id, label: c.kicker.split('·')[1]?.trim() || c.id })), { id: 'enter', label: 'Enter' }], []);

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape') onDone();
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onDone]);

  const jump = (id) => scroller.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div role="dialog" aria-modal="true" aria-label="ARES mission story" className="story-brief">
      <div className="story-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className="story-top">
        <div className="flex items-center gap-2 min-w-0">
          <span className="logo-mark" aria-hidden="true" />
          <span className="display text-[20px] font-semibold tracking-tight">AR<span className="text-dusk">ES</span></span>
          <span className="text-xs text-dust hidden sm:inline truncate">Autonomous EVA Routing</span>
        </div>
        <nav className="story-chips" aria-label="Story chapters">
          {nav.map((c) => (
            <button key={c.id} type="button" className={active === c.id ? 'is-on' : ''} onClick={() => jump(c.id)}>{c.label}</button>
          ))}
        </nav>
        <button type="button" className="btn btn-ghost !min-h-8 !text-xs" onClick={onDone}>Skip</button>
      </header>

      <div ref={scroller} className="story-scroll">
        <div className="story-stage">
          <div className="story-globe">
            <CraterScene phase={progress} />
            <div className="story-globe-cap">
              <span className="num text-[11px] text-dusk">{mission.name} · Jezero crater</span>
              <span className="num text-[11px] text-dust">LMST {p2(t.h)}:{p2(t.m)} · Three.js flyover</span>
            </div>
          </div>

          <div className="story-copy">
            <section id="hero" className="story-hero">
              <p className="rise num text-[12px] tracking-[0.22em] uppercase text-dusk">Mission story · {mission.code}</p>
              <h1 className="rise display text-[42px] sm:text-[64px] lg:text-[78px] font-medium mt-4 max-w-[16ch]">
                Navigate the surface of <span className="text-dusk">Mars</span>.
              </h1>
              <p className="rise text-[17px] sm:text-[19px] text-dust max-w-[46ch] mt-5">
                The first humans who walk here cannot wait for Earth to answer. ARES turns NASA orbital data into a Go/No-Go for every EVA, and re-plans when the ground changes.
              </p>
              <div className="rise flex flex-wrap items-center gap-3 mt-8">
                <button autoFocus className="btn btn-pri !min-h-12 !px-6 !text-[15px]" onClick={onDone}>Enter the surface</button>
                <button type="button" className="btn !min-h-12" onClick={() => jump('origin')}>Read the story</button>
              </div>
              <p className="text-xs text-dim mt-4">Scroll · or press <span className="kbd">Enter</span> to skip</p>
            </section>

            {STORY_CHAPTERS.map((c) => (
              <section key={c.id} id={c.id} className="story-act">
                <p className="num text-[12px] tracking-[0.18em] uppercase text-dusk">{c.kicker}</p>
                <h2 className="display text-[32px] sm:text-[44px] font-medium mt-3 max-w-[18ch]">{c.title}</h2>
                <p className="text-[16px] text-dust max-w-[52ch] mt-4 leading-relaxed">{c.body}</p>
                <div className="story-fact">
                  <div className="display text-[28px]">{c.fact[0]}</div>
                  <p className="text-[13px] text-dust">{c.fact[1]}</p>
                </div>
                {c.id === 'hazard' && (
                  <div className="story-grid mt-6">
                    {STORY_HAZARDS.map((h) => (
                      <article key={h.id} className="lift-card">
                        <span className="tag tag-caution">{h.label}</span>
                        <h3 className="font-semibold mt-2">{h.hint}</h3>
                        <p>{h.copy}</p>
                      </article>
                    ))}
                  </div>
                )}
                {c.id === 'navigate' && (
                  <div className="story-grid mt-6">
                    {STORY_NAV.map((m) => (
                      <article key={m.id} className="lift-card">
                        <span className="tag tag-info">{m.label}</span>
                        <h3 className="font-semibold mt-2">{m.hint}</h3>
                        <p>{m.copy}</p>
                      </article>
                    ))}
                  </div>
                )}
                {c.id === 'surface' && (
                  <div className="story-grid mt-6">
                    {STORY_SITES.map((s) => (
                      <article key={s.id} className="lift-card">
                        <span className="tag tag-info">{s.tag}</span>
                        <h3 className="font-semibold mt-2">{s.name}</h3>
                        <p>{s.text}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ))}

            <section id="enter" className="story-act story-enter">
              <p className="num text-[12px] tracking-[0.18em] uppercase text-dusk">Close</p>
              <h2 className="display text-[36px] sm:text-[52px] font-medium mt-3 max-w-[16ch]">You are the origin of every route.</h2>
              <p className="text-[16px] text-dust max-w-[48ch] mt-4">Click the globe. Begin EVA. Report a hazard. Watch the line redraw. That is the product.</p>
              <button className="btn btn-pri !min-h-12 !px-6 !text-[15px] mt-8" onClick={onDone}>
                Start planning <Icon n="arrow" s={15} />
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
