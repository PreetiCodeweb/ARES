import { memo } from 'react';
import { MISSIONS, useMission } from '../context/MissionContext.jsx';
import { useNavigation } from '../context/NavigationContext.jsx';
import { useDecision } from '../context/DecisionContext.jsx';
import { ROLES, useUi } from '../context/UiContext.jsx';
import { useLmst, useOnline } from '../hooks/useClock.js';
import { Icon } from '../lib/icons.jsx';
import { Menu, MenuItem, Seg } from '../lib/ui.jsx';

export const VIEWS = [
  { id: 'overview', label: 'Mission brief', short: 'Brief', icon: 'globe' },
  { id: 'explorer', label: 'Surface explorer', short: 'Explore', icon: 'map' },
  { id: 'planner', label: 'Traverse planner', short: 'Plan', icon: 'route' },
  { id: 'science', label: 'Science targets', short: 'Science', icon: 'flask' },
  { id: 'environment', label: 'Environment', short: 'Weather', icon: 'thermo' },
  { id: 'catalogue', label: 'Data catalogue', short: 'Data', icon: 'db' }
];
const p2 = (n) => String(n).padStart(2, '0');

const Clock = memo(function Clock({ lon }) {
  const t = useLmst(lon);
  return (
    <div className="hidden xl:flex items-center gap-2 text-[13px]" title="Local mean solar time at the site, computed from the real Mars clock">
      <Icon n="sun" s={15} className={t.day ? 'text-butter' : 'text-dusk'} />
      <span className="num font-semibold">{p2(t.h)}:{p2(t.m)}</span>
      <span className="text-dust hidden xl:inline">LMST · {t.day ? 'daylight' : 'night'}</span>
    </div>
  );
});

export function Header() {
  const { mission, missionId, setMissionId } = useMission();
  const n = useNavigation();
  const ret = n.safeReturn.status;
  const { role, setRole, setPalette } = useUi();
  const online = useOnline();
  return (
    <header className="shell-header h-14 shrink-0 flex items-center gap-1.5 sm:gap-3 px-2.5 sm:px-5 border-b border-line relative z-30 min-w-0 overflow-hidden">
      <div className="flex items-center gap-2 shrink-0">
        <span className="logo-mark" aria-hidden="true" />
        <span className="display text-[20px] sm:text-[22px] font-semibold tracking-tight">AR<span className="text-dusk">ES</span></span>
      </div>
      <Menu trigger={({ toggle, open }) => (
        <button className="btn btn-ghost !px-2 min-w-0 max-w-[46vw] sm:max-w-none" onClick={toggle} aria-haspopup="menu" aria-expanded={open}>
          <span className="truncate">{mission.name}</span><span className="text-dust font-normal hidden sm:inline">Sol {mission.activeSol}</span><Icon n="chev" s={14} />
        </button>
      )}>
        {MISSIONS.map((m) => <MenuItem key={m.id} active={m.id === missionId} onClick={() => setMissionId(m.id)} hint={`${m.code} · ${m.subtitle}`}>{m.name}</MenuItem>)}
      </Menu>
      <div className="flex-1" />
      <Clock lon={mission.coordinates.lon} />
      <span className={`tag hidden xl:inline-flex ${ret === 'ponr' ? 'tag-hold' : ret === 'low' ? 'tag-caution' : 'tag-go'}`} title="Safe return uses the routing engine, not a circular radius">
        {ret === 'ponr' ? 'Point of no return' : ret === 'low' ? 'Return margin low' : 'Return nominal'}
      </span>
      {online
        ? <span className="tag tag-go shrink-0" title="Simulated one-way signal delay to Earth"><Icon n="signal" s={13} /><span className="hidden xl:inline">Link up · 14.2 min delay</span><span className="xl:hidden">Link</span></span>
        : <span className="tag tag-caution shrink-0" title="Plans and EVA briefs keep working offline"><Icon n="off" s={13} />Offline</span>}
      <div className="hidden xl:block"><Seg label="Console" value={role} onChange={setRole} options={ROLES.map((r) => ({ id: r.id, label: r.label, hint: r.hint }))} /></div>
      <button className="btn btn-ghost !px-2 shrink-0" onClick={() => setPalette(true)} aria-label="Open command palette">
        <Icon n="cmd" s={15} /><span className="hidden md:inline">Search</span>
      </button>
    </header>
  );
}

export function Nav() {
  const { view, setView } = useUi();
  const { assessment: a, planVersion, routeMode, hazards } = useMission();
  const d = useDecision();
  const tag = { go: 'tag-go', caution: 'tag-caution', hold: 'tag-hold' }[a.state];
  const engineTag = { GO: 'tag-go', CAUTION: 'tag-caution', NO_GO: 'tag-hold', REROUTE_REQUIRED: 'tag-caution' }[d?.decision] || (d?.engineOnline ? 'tag-info' : 'tag-caution');
  return (
    <>
      <aside className="hidden lg:flex w-56 shrink-0 flex-col justify-between p-3 border-r border-line bg-basalt/80">
        <nav aria-label="Workspace" className="flex flex-col gap-0.5">
          {VIEWS.map((v) => (
            <button key={v.id} onClick={() => setView(v.id)} aria-current={view === v.id ? 'page' : undefined}
              className={`relative flex items-center gap-3 h-10 px-3 rounded-[10px] text-[13px] font-semibold text-left transition-colors ${view === v.id ? 'bg-white/[.07] text-bone' : 'text-dust hover:text-bone hover:bg-white/[.04]'}`}>
              {view === v.id && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-dusk" />}
              <Icon n={v.icon} s={17} />{v.label}
            </button>
          ))}
        </nav>
        <div className="well p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between"><span className="label">Plan</span><span className={`tag ${tag}`}>{a.headline}</span></div>
          <div className="text-xs text-dust leading-relaxed">v{planVersion} · {routeMode === 'safe' ? 'Safe path' : routeMode === 'direct' ? 'Direct' : 'Science max'}<br />{hazards.length} reported hazard{hazards.length === 1 ? '' : 's'}</div>
          <div className="flex items-center justify-between pt-1 border-t border-line"><span className="label">Engine</span><span className={`tag ${engineTag}`}>{d?.decision ? String(d.decision).replace(/_/g, ' ') : d?.engineOnline ? 'Online' : 'Offline'}</span></div>
        </div>
      </aside>
      <nav aria-label="Workspace" className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-6 border-t border-line bg-basalt/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {VIEWS.map((v) => (
          <button key={v.id} onClick={() => setView(v.id)} aria-current={view === v.id ? 'page' : undefined} aria-label={v.label}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${view === v.id ? 'text-dusk' : 'text-dust'}`}>
            <Icon n={v.icon} s={19} /><span className="truncate max-w-full px-0.5">{v.short}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

export { StoryBrief as Briefing } from './StoryBrief.jsx';
