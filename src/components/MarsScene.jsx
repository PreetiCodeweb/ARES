import { useEffect, useRef } from 'react';

/**
 * Lightweight WebGL-free Mars: starfield + lit sphere with a procedural
 * albedo, terminator and atmosphere. Scroll `phase` (0–1) eases zoom, spin and glow.
 */
export function MarsScene({ phase = 0.35, accent = 'ember', className = '' }) {
  const ref = useRef(null);
  const phaseRef = useRef(phase);
  const accentRef = useRef(accent);
  phaseRef.current = phase;
  accentRef.current = accent;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, w = 0, h = 0, dpr = 1, t0 = performance.now();

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.2,
      a: Math.random() * 0.7 + 0.15,
      tw: Math.random() * Math.PI * 2,
      s: 0.4 + Math.random() * 1.4
    }));

    const noise = (x, y) => {
      const s = Math.sin(x * 1.7) * Math.cos(y * 1.3) + Math.sin(x * 3.1 + y * 0.7) * 0.5;
      return s * 0.5 + 0.5;
    };

    const sample = (lon, lat) => {
      const n = noise(lon * 2.2, lat * 3.4);
      const bands = 0.45 + 0.55 * noise(lon * 0.8 + 2, lat * 5.2);
      const canyon = Math.pow(Math.max(0, Math.sin(lon * 3.4 + lat * 0.6) * 0.5 + 0.2), 2);
      const ice = lat > 0.78 || lat < -0.82 ? 0.55 + 0.45 * n : 0;
      const r = 120 + n * 90 + canyon * 50;
      const g = 48 + n * 42 + ice * 140;
      const b = 28 + n * 18 + ice * 160 + canyon * 10;
      const shade = 0.55 + bands * 0.45;
      return [r * shade, g * shade, b * shade];
    };

    const resize = () => {
      const rec = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, Math.floor(rec.width));
      h = Math.max(1, Math.floor(rec.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      const dt = (now - t0) / 1000;
      const p = phaseRef.current;
      const ember = accentRef.current !== 'dusk';
      ctx.clearRect(0, 0, w, h);

      const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.55, Math.max(w, h) * 0.7);
      g.addColorStop(0, ember ? 'rgba(228,97,58,0.16)' : 'rgba(127,200,204,0.14)');
      g.addColorStop(0.45, 'rgba(8,7,11,0.15)');
      g.addColorStop(1, 'rgba(8,7,11,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const tw = reduce ? s.a : s.a * (0.55 + 0.45 * Math.sin(dt * s.s + s.tw));
        ctx.fillStyle = `rgba(244,239,233,${tw})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const size = Math.min(w, h);
      const zoom = 0.52 + p * 0.28;
      const R = size * zoom * 0.42;
      const cx = w * 0.52;
      const cy = h * 0.54;
      const rot = reduce ? 0.35 : dt * (0.12 + p * 0.08) + p * 1.4;
      const light = { x: -0.45, y: -0.35, z: 0.82 };
      const step = Math.max(2, Math.round(R / 42));

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R + 18, 0, Math.PI * 2);
      ctx.clip();
      const atm = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R + 22);
      atm.addColorStop(0, 'rgba(0,0,0,0)');
      atm.addColorStop(0.72, ember ? 'rgba(228,97,58,0.05)' : 'rgba(127,200,204,0.06)');
      atm.addColorStop(1, ember ? 'rgba(127,200,204,0.28)' : 'rgba(92,200,255,0.32)');
      ctx.fillStyle = atm;
      ctx.fillRect(cx - R - 24, cy - R - 24, R * 2 + 48, R * 2 + 48);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      for (let y = -R; y <= R; y += step) {
        const span = Math.sqrt(Math.max(0, R * R - y * y));
        for (let x = -span; x <= span; x += step) {
          const nx = x / R, ny = y / R;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const lat = ny;
          const lon = Math.atan2(nx, nz) + rot;
          const lambert = Math.max(0.06, nx * light.x + ny * light.y + nz * light.z);
          const [cr, cg, cb] = sample(lon, lat);
          const rim = Math.pow(1 - nz, 2.2) * 0.35;
          const night = lambert < 0.12 ? 0.35 : 1;
          ctx.fillStyle = `rgb(${Math.min(255, cr * lambert * night + rim * 180)},${Math.min(255, cg * lambert * night + rim * 90)},${Math.min(255, cb * lambert * night + rim * 70)})`;
          ctx.fillRect(cx + x, cy + y, step + 0.6, step + 0.6);
        }
      }

      const sheen = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
      sheen.addColorStop(0, 'rgba(255,220,180,0.18)');
      sheen.addColorStop(0.35, 'rgba(255,180,120,0.04)');
      sheen.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = ember ? 'rgba(228,97,58,0.35)' : 'rgba(127,200,204,0.4)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      raf = reduce ? 0 : requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (reduce) draw(t0);
    else raf = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className={`mars-scene pointer-events-none ${className}`} aria-hidden="true" />;
}
