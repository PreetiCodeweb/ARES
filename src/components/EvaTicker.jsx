import { useMission } from '../context/MissionContext.jsx';
import { useNavigation } from '../context/NavigationContext.jsx';
import { useDecision } from '../context/DecisionContext.jsx';
import { Icon } from '../lib/icons.jsx';

function line(m, n, d) {
  const dest = n.destination?.name;
  const mode = n.controlMode;
  if (n.safeReturn?.status === 'ponr') {
    return { tone: 'bad', icon: 'alert', text: 'Point of no return. Walk-back oxygen is gone. Compute the habitat route now.' };
  }
  if (n.rerouteOffer) {
    return { tone: 'bad', icon: 'alert', text: `Hazard ${n.rerouteOffer.metersAhead} m ahead. Suggested reroute is ready — accept to leave the corridor.` };
  }
  if (m.revalidating) {
    return { tone: 'warn', icon: 'alert', text: 'Hazard report in flight. Mission Control is validating. Cached routes pending revalidation.' };
  }
  if (n.upcoming) {
    return { tone: n.upcoming.band === 'hazard' ? 'bad' : 'warn', icon: 'alert', text: `${n.upcoming.name} in ${n.upcoming.meters} m. Hold the GPS line. Slow on slope.` };
  }
  if (n.following) {
    return { tone: 'ok', icon: 'play', text: `Walking the ${m.routeMode} line toward ${dest || 'the planned traverse'}. ${(n.remainingKm || 0).toFixed(2)} km remaining · ${n.etaMin} min · O₂ ${n.plss.o2RemainingPercent}%.` };
  }
  if (mode === 'walk') {
    return { tone: 'info', icon: 'user', text: 'Walk mode. W/S translate, A/D yaw. Speed drops on slope and inside reported hazards.' };
  }
  if (dest && n.comparisons) {
    const rec = n.routeRank?.recommended;
    return { tone: 'info', icon: 'route', text: `Three routes to ${dest}. ${rec ? `${rec[0].toUpperCase()}${rec.slice(1)} is lowest cost. ` : ''}Begin EVA to follow, or switch Safest / Fastest / Science.` };
  }
  if (d?.decision === 'NO_GO') {
    return { tone: 'bad', icon: 'x', text: 'Engine NO-GO. Read the verdict. Switch to the safest path or return to the habitat.' };
  }
  if (d?.decision === 'CAUTION') {
    return { tone: 'warn', icon: 'alert', text: 'Engine CAUTION. The walk is legal with advisories — check slope, hazards and return margin.' };
  }
  if (mode === 'navigate' && !n.following) {
    return { tone: 'info', icon: 'target', text: dest ? `Navigate armed for ${dest}. Begin EVA to follow the solved polyline.` : 'Choose a destination on the globe, then Begin EVA.' };
  }
  return { tone: 'info', icon: 'globe', text: `Sol ${m.mission.activeSol} at ${m.mission.habSite.name}. Observe the globe. Click any point to solve three routes from where you stand.` };
}

export function EvaTicker() {
  const m = useMission();
  const n = useNavigation();
  const d = useDecision();
  const s = line(m, n, d);
  const cls = { info: 'tag-info', ok: 'tag-go', warn: 'tag-caution', bad: 'tag-hold' }[s.tone];
  return (
    <div className="eva-ticker" role="status" aria-live="polite">
      <span className={`tag ${cls}`}><Icon n={s.icon} s={12} />Live</span>
      <p>{s.text}</p>
      <span className="num text-[11px] text-dim hidden md:inline">{n.headingText}</span>
    </div>
  );
}
