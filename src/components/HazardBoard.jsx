import { HAZARD_KINDS, useMission } from '../context/MissionContext.jsx';
import { useNavigation } from '../context/NavigationContext.jsx';
import { useTelemetry } from '../context/TelemetryContext.jsx';
import { useDecision } from '../context/DecisionContext.jsx';
import { STORY_HAZARDS } from '../data/storyData.js';
import { Icon } from '../lib/icons.jsx';

const STEP = { ok: 'text-sol', info: 'text-dusk', warn: 'text-butter' };

export function HazardBoard() {
  const m = useMission();
  const n = useNavigation();
  const tel = useTelemetry();
  const d = useDecision();
  const live = n.upcoming;
  const hit = d?.hazardAlert?.route_affected;
  return (
    <section className="card p-4 sm:p-5 flex flex-col gap-3" aria-label="Hazard system">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="label">Hazard system</div>
          <h2 className="font-semibold text-[15px] mt-0.5">Report · validate · replace</h2>
        </div>
        <span className={`tag ${hit ? 'tag-hold' : m.revalidating ? 'tag-caution live' : m.hazards.length ? 'tag-caution' : 'tag-go'}`}>
          {hit ? 'Reroute required' : m.revalidating ? 'Validating' : `${m.hazards.length} on map`}
        </span>
      </div>
      <p className="text-xs text-dust">Drop a field report on the planned line ahead of the crew. Mission Control validates, A* rebuilds, the engine re-scores.</p>
      <div className="grid gap-2">
        {STORY_HAZARDS.map((h) => {
          const kind = HAZARD_KINDS[h.id];
          const count = m.hazards.filter((x) => x.kind === h.id).length;
          return (
            <button key={h.id} type="button" className="lift-card !p-3 text-left" onClick={() => m.reportHazard(h.id, tel.progress)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[13px]">{kind.label}</span>
                <span className="tag tag-caution">{count ? `${count} live` : 'Report'}</span>
              </div>
              <p className="text-[12px] text-dust mt-1">{h.copy}</p>
            </button>
          );
        })}
      </div>
      {live && (
        <div className={`well p-3 ${live.band === 'hazard' ? 'hazard-pulse' : ''}`}>
          <div className="font-semibold text-[13px]">Ahead · {live.name}</div>
          <p className="text-xs text-dust mt-1">{live.meters} m on the current GPS line{live.slope > 8 ? ` · slope ${live.slope.toFixed(1)}°` : ''}.</p>
        </div>
      )}
      {n.rerouteOffer && (
        <button type="button" className="btn btn-pri" onClick={n.acceptReroute}>
          <Icon n="route" s={14} />Accept reroute · {n.rerouteOffer.metersAhead} m ahead
        </button>
      )}
      {m.hazardLog.length > 0 && (
        <ol className="flex flex-col gap-2">
          {m.hazardLog.slice(-4).map((e) => (
            <li key={e.id} className="flex gap-2.5 text-[12px]">
              <span className={`num font-bold ${STEP[e.tone] || 'text-dust'}`}>{e.n}</span>
              <span className="text-bone font-semibold">{e.title}</span>
              <span className="text-dust truncate">{e.detail}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
