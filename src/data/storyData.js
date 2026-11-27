/** Cinematic mission story shared by the first-visit briefing and Mission brief. */

export const STORY_CHAPTERS = [
  {
    id: 'origin',
    kicker: 'Act I · The delay',
    title: 'Earth cannot steer this walk.',
    accent: 'Earth',
    body: 'One-way light time to Mars is three to twenty-two minutes. When a boot slips in Jezero, Houston hears about it after the crew has already chosen. The copilot has to live on the surface.',
    fact: ['3–22 min', 'one-way signal delay. ARES decides here, not in Goldstone.']
  },
  {
    id: 'surface',
    kicker: 'Act II · The surface',
    title: 'NASA data, walking intelligence.',
    accent: 'NASA',
    body: 'Trek imagery, MOLA elevation, IAU names. Click any point on the globe. ARES solves three routes from where you stand — Safest, Fastest, Science — and asks a single question: can a human walk here?',
    fact: ['15°', 'slope wall. Every A* path is scored against it.']
  },
  {
    id: 'hazard',
    kicker: 'Act III · The ground changes',
    title: 'Hazards are not decorations.',
    accent: 'Hazards',
    body: 'Boulder fields, slope failures, dust devil tracks. Report one on the active line. Mission Control validates. A* publishes a replacement. The decision engine re-scores GO, CAUTION, or NO-GO — and whether you can still come home.',
    fact: ['seconds', 'from crew report to a terrain-aware reroute.']
  },
  {
    id: 'navigate',
    kicker: 'Act IV · Active navigation',
    title: 'Observe. Walk. Navigate.',
    accent: 'Navigate',
    body: 'Orbit the planet, place the crew, or follow the polyline in a heading-up GPS. WASD on the surface. Oxygen burns with slope and dust, not a fake timer. The reachable envelope shrinks with every step.',
    fact: ['45 min', 'oxygen walk-back reserve held on every plan.']
  },
  {
    id: 'decision',
    kicker: 'Act V · The call',
    title: 'Plan the walk that gets everyone home.',
    accent: 'home',
    body: 'Terrain 30%. Hazard 35%. Resource 20%. Mission 15%. GO, CAUTION, NO-GO, or POINT OF NO RETURN. ARES does not show astronauts where Mars is. It helps them decide where to go — and whether they can return.',
    fact: ['GO / NO-GO', 'written reasons, not a chatbot.']
  }
];

export const STORY_SITES = [
  { id: 'jezero', tag: 'Perseverance', name: 'Jezero Crater', text: 'Ancient river delta. Sample cache, carbonates, and the walk from Octavia Landing.' },
  { id: 'gale', tag: 'Curiosity', name: 'Gale Crater', text: 'Layered Mt. Sharp. Hematite ridge, sulfate climb, debris-flow science.' },
  { id: 'valles', tag: 'Coprates', name: 'Valles Marineris', text: 'Canyon floor habitat. Long-haul orbital traverses and wall-slope caution.' }
];

export const STORY_HAZARDS = [
  { id: 'boulders', label: 'Boulder field', hint: 'Rocks too large to step over', copy: 'A* raises cost in a 40 px radius. The safest line bends; the fastest still pays.' },
  { id: 'slope', label: 'Slope failure', hint: 'Loose regolith, active slumping', copy: '15° is the wall. Reported slumps become no-go cells until a replacement path exists.' },
  { id: 'dust', label: 'Dust devil track', hint: 'Visibility and suit abrasion', copy: 'Optical depth climbs. Speed drops. The GPS HUD offers a corridor around the plume.' }
];

export const STORY_NAV = [
  { id: 'observe', label: 'Observe', hint: 'Inspect without moving', copy: 'Orbit or astronaut camera. Clicks set a destination. Three polylines appear with EVA time and O₂.' },
  { id: 'walk', label: 'Walk', hint: 'WASD from where you stand', copy: 'Translate on heading. Speed 1.0× on flats, 0.35× in hazards. Slope scales the burn.' },
  { id: 'navigate', label: 'Navigate', hint: 'Follow the solved route', copy: 'Begin EVA. Heading-up GPS, next instruction, upcoming hazard, accept-reroute when the ground changes.' }
];

export const STORY_LOOP = [
  ['You', 'Position is the origin for every route, chart and life-support number.'],
  ['Solver', 'A* from you: safest, fastest, or science-weighted. Not a straight line.'],
  ['Engine', 'Backend scores terrain, hazards and consumables. GO / CAUTION / NO-GO.'],
  ['Loop', 'Walk, burn PLSS, report a hazard, re-solve, re-score. Closed.']
];
