import { useMission, MISSIONS } from '../context/MissionContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { Icon } from '../lib/icons.jsx';
import { lat, lon } from '../lib/fmt.js';
import { STORY_CHAPTERS, STORY_HAZARDS, STORY_LOOP, STORY_NAV, STORY_SITES } from '../data/storyData.js';
import { CraterScene } from '../components/CraterScene.jsx';

const LIVE = [
  ['Real NASA data', 'Atlas imagery and elevation, science target names and spectral classes.'],
  ['Modelled', 'Local terrain used by the solver, suit consumables, line-of-sight to the habitat.'],
  ['Simulated', 'Crew telemetry, signal delay, wind, and the Mission Control validation step.']
];

export default function Overview() {
  const { mission: m, pois, setMissionId, missionId } = useMission();
  const { setView } = useUi();
  const top = [...pois].sort((a, b) => b.habitabilityScore - a.habitabilityScore).slice(0, 3);
  const openSite = (id) => { setMissionId(id); setView('explorer'); };

  return (
    <div className="flex flex-col">
      <section className="overview-hero relative">
        <CraterScene auto />
        <div className="relative z-10 max-w-[1100px] mx-auto">
          <p className="num text-[12px] tracking-[0.22em] uppercase text-dusk">{m.code} · Sol {m.activeSol}</p>
          <h1 className="display text-[40px] sm:text-[62px] lg:text-[76px] font-medium mt-3 max-w-[16ch] leading-[1.02]">
            Explore the world of <span className="text-dusk">Mars EVA</span>
          </h1>
          <p className="text-[17px] sm:text-[19px] text-dust max-w-[52ch] mt-5">
            {m.summary} ARES is the copilot that lives on the surface — three routes, a live hazard loop, and a Go/No-Go that still works when Earth is twenty minutes away.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <button className="btn btn-pri !min-h-12 !px-6" onClick={() => setView('explorer')}>Open surface explorer<Icon n="arrow" s={15} /></button>
            <button type="button" className="btn !min-h-12" onClick={() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Read the five acts</button>
          </div>
          <nav className="chapter-nav mt-8" aria-label="Brief chapters">
            {[['sites', 'Sites'], ['hazards', 'Hazards'], ['navigate', 'Navigation'], ['story', 'Story'], ['crew', 'Crew']].map(([id, label]) => (
              <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{label}</button>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-10">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <Fact k="Mission" v={m.code} s={m.subtitle} />
          <Fact k="Landing" v={m.landingDate} s={`Sol ${m.activeSol}`} />
          <Fact k="Site" v={lat(m.coordinates.lat).replace('° ', '°')} s={lon(m.coordinates.lon)} />
          <Fact k="Surface" v={`${m.tempRange.min}° to ${m.tempRange.max}°C`} s={`${m.pressureAvg} Pa · τ ${m.dustTau}`} />
        </section>

        <section id="sites" className="scroll-mt-6">
          <h2 className="display text-[28px] sm:text-[34px] font-medium">Featured landing sites</h2>
          <p className="text-dust mt-1 mb-4">Three NASA-grounded walks. Pick a crater, then enter the explorer.</p>
          <div className="grid md:grid-cols-3 gap-3">
            {STORY_SITES.map((s) => {
              const site = MISSIONS.find((x) => x.id === s.id);
              const on = missionId === s.id;
              return (
                <button key={s.id} type="button" onClick={() => openSite(s.id)} className={`lift-card text-left ${on ? '!border-dusk/50' : ''}`}>
                  <span className="tag tag-info">{s.tag}</span>
                  <h3 className="font-semibold text-[16px] mt-2">{s.name}</h3>
                  <p>{s.text}</p>
                  {site && <p className="text-[11px] text-dim num mt-2">{site.coordinates.lat.toFixed(2)}°, {site.coordinates.lon.toFixed(2)}°</p>}
                </button>
              );
            })}
          </div>
        </section>

        <section id="hazards" className="scroll-mt-6">
          <h2 className="display text-[28px] sm:text-[34px] font-medium">Hazard system</h2>
          <p className="text-dust mt-1 mb-4">The ground changes. ARES does not freeze the plan.</p>
          <div className="grid md:grid-cols-3 gap-3">
            {STORY_HAZARDS.map((h) => (
              <article key={h.id} className="lift-card">
                <span className="tag tag-caution">{h.label}</span>
                <h3 className="font-semibold mt-2">{h.hint}</h3>
                <p>{h.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="navigate" className="scroll-mt-6">
          <h2 className="display text-[28px] sm:text-[34px] font-medium">Active navigation</h2>
          <p className="text-dust mt-1 mb-4">Observe the globe, walk from your fix, or follow the solved line.</p>
          <div className="grid md:grid-cols-3 gap-3">
            {STORY_NAV.map((n) => (
              <article key={n.id} className="lift-card">
                <span className="tag tag-info">{n.label}</span>
                <h3 className="font-semibold mt-2">{n.hint}</h3>
                <p>{n.copy}</p>
              </article>
            ))}
          </div>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {STORY_LOOP.map(([t, d], i) => (
              <li key={t} className="lift-card">
                <div className="num text-dusk text-[12px]">0{i + 1}</div>
                <h3 className="font-semibold mt-1">{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="story" className="flex flex-col gap-8 scroll-mt-6">
          <div>
            <h2 className="display text-[28px] sm:text-[34px] font-medium">Five acts</h2>
            <p className="text-dust mt-1">The same story the first-visit briefing tells — kept here for the floor demo.</p>
          </div>
          {STORY_CHAPTERS.map((c) => (
            <article key={c.id} className="border-t border-line pt-5">
              <p className="num text-[12px] tracking-[0.16em] uppercase text-dusk">{c.kicker}</p>
              <h3 className="display text-[26px] sm:text-[32px] font-medium mt-2 max-w-[20ch]">{c.title}</h3>
              <p className="text-dust max-w-[62ch] mt-3">{c.body}</p>
              <div className="story-fact">
                <div className="display text-[24px]">{c.fact[0]}</div>
                <p className="text-[13px] text-dust">{c.fact[1]}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-3 scroll-mt-6" id="crew">
          <article className="lift-card">
            <h2 className="font-semibold text-[15px] row"><Icon n="target" className="text-ember2" />Science objectives</h2>
            {top.length ? top.map((p) => <div key={p.id} className="well p-3 mt-3"><div className="font-semibold text-[13px]">{p.name}</div><div className="text-xs text-dust">{p.category} · biosignature potential {p.biosignaturePotential.toLowerCase()}</div></div>) : <p className="text-sm text-dust mt-2">No targets catalogued for this site yet.</p>}
          </article>
          <article className="lift-card">
            <h2 className="font-semibold text-[15px] row"><Icon n="user" className="text-dusk" />EVA crew</h2>
            {[['Cmdr. Elena Vance', 'EVA-1 · Field geology lead'], ['Dr. Marcus Chen', 'EVA-2 · Astrobiologist']].map(([n, r]) => (
              <div key={n} className="well p-3 flex items-center justify-between gap-3 mt-3"><div><div className="font-semibold text-[13px]">{n}</div><div className="text-xs text-dust">{r}</div></div><span className="tag tag-go">Nominal</span></div>
            ))}
          </article>
          <article className="lift-card">
            <h2 className="font-semibold text-[15px] row"><Icon n="radio" className="text-sol" />Deep Space Network</h2>
            {[['Ground station', 'DSS-14 Goldstone'], ['One-way delay', '14.2 min (sim)'], ['Downlink', '2.0 Mbps X-band'], ['Uplink lock', '99.8%']].map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-2 last:border-0 text-[13px]"><span className="text-dust">{k}</span><span className="num font-semibold">{v}</span></div>)}
          </article>
        </section>

        <section>
          <h2 className="display text-[28px] font-medium">What is real, modelled and simulated</h2>
          <dl className="grid md:grid-cols-3 gap-3 mt-4">{LIVE.map(([k, v]) => <div key={k} className="lift-card"><dt className="font-semibold text-[13px]">{k}</dt><dd className="text-xs text-dust mt-1">{v}</dd></div>)}</dl>
        </section>

        <div className="flex flex-wrap items-center gap-3 pb-6">
          <button className="btn btn-pri !min-h-12 !px-6" onClick={() => setView('explorer')}>Enter {m.name}<Icon n="arrow" s={15} /></button>
          <button type="button" className="btn !min-h-12" onClick={() => window.dispatchEvent(new Event('ares:replay-story'))}>Replay story</button>
          <p className="text-xs text-dim max-w-[52ch]">Planning data is modelled and simulated for design review. Not for flight.</p>
        </div>
      </div>
    </div>
  );
}

const Fact = ({ k, v, s }) => (
  <div className="lift-card !p-3 min-w-0">
    <div className="label">{k}</div>
    <div className="num text-[20px] font-semibold leading-tight mt-0.5 truncate">{v}</div>
    {s && <div className="text-xs text-dust mt-0.5 truncate">{s}</div>}
  </div>
);
