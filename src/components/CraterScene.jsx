import { useEffect, useRef } from 'react';

/**
 * Three.js Jezero-style crater: rim, floor, western delta, dust, and a camera
 * that dives from orbit as `phase` (0–1) advances. `auto` slowly orbits on its own.
 */
export function CraterScene({ phase = 0, auto = false, className = '' }) {
  const wrap = useRef(null);
  const phaseRef = useRef(phase);
  const autoRef = useRef(auto);
  phaseRef.current = phase;
  autoRef.current = auto;

  useEffect(() => {
    const host = wrap.current;
    if (!host) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, raf = 0, renderer, scene, resizeObs;

    import('three').then((THREE) => {
      if (dead || !wrap.current) return;

      const hash = (x, z) => {
        const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      const valueNoise = (x, z) => {
        const ix = Math.floor(x), iz = Math.floor(z);
        const fx = x - ix, fz = z - iz;
        const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
        const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
        return a * (1 - ux) * (1 - uz) + b * ux * (1 - uz) + c * (1 - ux) * uz + d * ux * uz;
      };
      const fbm = (x, z) => valueNoise(x, z) * 0.5 + valueNoise(x * 2.1, z * 2.1) * 0.28 + valueNoise(x * 4.3, z * 4.3) * 0.14;

      const heightAt = (x, z) => {
        const r = Math.hypot(x, z);
        const n = fbm(x * 0.32, z * 0.32);
        const rimR = 5.7, floorR = 3.45;
        let h = 0.42 + n * 0.62;
        if (r < 12) h += Math.exp(-(((r - rimR) * 0.26) ** 2)) * 0.62;
        if (r <= floorR) {
          h = -0.98 + n * 0.14 + Math.sin(x * 1.6) * Math.cos(z * 1.15) * 0.04;
        } else if (r < rimR) {
          const t = (r - floorR) / (rimR - floorR);
          h = -0.98 + t * t * (1.28 + n * 0.22);
        }
        const fan = x < -0.35 && x > -6.4 && Math.abs(z) < 2.35 + Math.max(0, -x) * 0.08;
        if (fan && r < rimR + 0.5) {
          const rise = Math.max(0, (-x - 0.6) / 5.2) * (1 - Math.min(1, Math.abs(z) / 2.3));
          h = Math.max(h, -0.98 + rise * 0.72);
        }
        if (r < 1.05) h += (1 - r / 1.05) * 0.07;
        return h;
      };

      const colorAt = (x, z, h) => {
        const r = Math.hypot(x, z);
        const n = fbm(x * 0.5, z * 0.5);
        const floor = r < 3.5;
        const rim = r > 4.8 && r < 6.4;
        const delta = x < -0.8 && r < 5.8 && Math.abs(z) < 2.2;
        const c = new THREE.Color();
        if (floor) c.setRGB(0.28 + n * 0.08, 0.14 + n * 0.04, 0.09);
        else if (delta) c.setRGB(0.62 + n * 0.1, 0.38 + n * 0.06, 0.24);
        else if (rim) c.setRGB(0.78 + n * 0.08, 0.42, 0.26);
        else c.setRGB(0.55 + n * 0.12 + h * 0.08, 0.28 + n * 0.05, 0.16);
        return c;
      };

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x08070b);
      scene.fog = new THREE.FogExp2(0x1a100e, 0.046);

      const camera = new THREE.PerspectiveCamera(42, 1, 0.08, 220);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.domElement.className = 'mars-scene pointer-events-none';
      host.appendChild(renderer.domElement);

      const sun = new THREE.DirectionalLight(0xffd2a8, 2.15);
      sun.position.set(-10, 8.5, 6);
      scene.add(sun);
      scene.add(new THREE.HemisphereLight(0x7aa0c8, 0x5a2a18, 0.55));
      const fill = new THREE.DirectionalLight(0x7fc8cc, 0.22);
      fill.position.set(8, 3, -6);
      scene.add(fill);

      const SEG = 148;
      const SIZE = 28;
      const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const y = heightAt(x, z);
        pos.setY(i, y);
        const c = colorAt(x, z, y);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.02,
        flatShading: false
      }));
      scene.add(ground);

      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(42, 24, 16),
        new THREE.MeshBasicMaterial({ color: 0xc45a32, transparent: true, opacity: 0.055, side: THREE.BackSide, depthWrite: false })
      );
      scene.add(atmo);

      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(11, 48, 32),
        new THREE.MeshStandardMaterial({ color: 0xb85a32, roughness: 0.9, metalness: 0.05, emissive: 0x3a140c, emissiveIntensity: 0.18 })
      );
      planet.position.set(-38, 16, -70);
      scene.add(planet);
      const limb = new THREE.Mesh(
        new THREE.SphereGeometry(11.35, 32, 24),
        new THREE.MeshBasicMaterial({ color: 0x7fc8cc, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false })
      );
      limb.position.copy(planet.position);
      scene.add(limb);

      const starGeo = new THREE.BufferGeometry();
      const starN = 700;
      const starPos = new Float32Array(starN * 3);
      for (let i = 0; i < starN; i++) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(2 * Math.random() - 1);
        const rad = 70 + Math.random() * 40;
        starPos[i * 3] = Math.sin(v) * Math.cos(u) * rad;
        starPos[i * 3 + 1] = Math.sin(v) * Math.sin(u) * rad * 0.55 + 18;
        starPos[i * 3 + 2] = Math.cos(v) * rad;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf4efe9, size: 0.18, transparent: true, opacity: 0.85, depthWrite: false })));

      const dustN = 480;
      const dustGeo = new THREE.BufferGeometry();
      const dustPos = new Float32Array(dustN * 3);
      const dustVel = new Float32Array(dustN * 3);
      for (let i = 0; i < dustN; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 16;
        dustPos[i * 3 + 1] = Math.random() * 2.2 - 0.2;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
        dustVel[i * 3] = 0.12 + Math.random() * 0.18;
        dustVel[i * 3 + 1] = (Math.random() - 0.5) * 0.04;
        dustVel[i * 3 + 2] = (Math.random() - 0.4) * 0.1;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xe8a070, size: 0.045, transparent: true, opacity: 0.45, depthWrite: false }));
      scene.add(dust);

      const habX = -3.35, habZ = 0.42;
      const habY = heightAt(habX, habZ) + 0.06;
      const hab = new THREE.Group();
      const habMat = new THREE.MeshStandardMaterial({ color: 0xd8d0c4, roughness: 0.55, metalness: 0.2 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 8), habMat);
      body.position.set(habX, habY, habZ);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: 0x7fc8cc, roughness: 0.3, metalness: 0.15, emissive: 0x7fc8cc, emissiveIntensity: 0.25 }));
      dome.position.set(habX, habY + 0.09, habZ);
      hab.add(body, dome);
      scene.add(hab);
      const beacon = new THREE.PointLight(0xe4613a, 1.6, 4.5);
      beacon.position.set(habX, habY + 0.22, habZ);
      scene.add(beacon);

      const pathPts = [
        new THREE.Vector3(habX, habY + 0.04, habZ),
        new THREE.Vector3(-1.8, heightAt(-1.8, 0.2) + 0.05, 0.2),
        new THREE.Vector3(0.2, heightAt(0.2, -0.4) + 0.05, -0.4),
        new THREE.Vector3(1.6, heightAt(1.6, 0.6) + 0.05, 0.6)
      ];
      const path = new THREE.CatmullRomCurve3(pathPts);
      const pathGeo = new THREE.TubeGeometry(path, 48, 0.018, 5, false);
      scene.add(new THREE.Mesh(pathGeo, new THREE.MeshBasicMaterial({ color: 0x7fc8cc, transparent: true, opacity: 0.85 })));

      const keys = [
        { p: new THREE.Vector3(9.2, 7.6, 9.8), t: new THREE.Vector3(0.1, -0.35, 0.15) },
        { p: new THREE.Vector3(5.1, 3.4, 6.8), t: new THREE.Vector3(-0.5, -0.45, 0.2) },
        { p: new THREE.Vector3(1.6, 1.35, 3.6), t: new THREE.Vector3(-1.6, -0.55, 0.15) },
        { p: new THREE.Vector3(-1.15, 0.82, 2.05), t: new THREE.Vector3(-3.1, -0.35, 0.35) }
      ];
      const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
      const setCamera = (p, time) => {
        const u = Math.min(0.999, Math.max(0, p));
        const scaled = u * (keys.length - 1);
        const i = Math.floor(scaled);
        const f = scaled - i;
        const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
        const s = f * f * (3 - 2 * f);
        camPos.lerpVectors(a.p, b.p, s);
        camLook.lerpVectors(a.t, b.t, s);
        const yaw = Math.sin(time * 0.12) * (0.18 + u * 0.12);
        camPos.x += yaw * 0.35;
        camPos.z += Math.cos(time * 0.1) * 0.12;
        camera.position.copy(camPos);
        camera.lookAt(camLook);
      };

      const fit = () => {
        const rec = host.getBoundingClientRect();
        const w = Math.max(1, rec.width), h = Math.max(1, rec.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      resizeObs = new ResizeObserver(fit);
      resizeObs.observe(host);
      fit();

      const clock = new THREE.Clock();
      const tick = () => {
        if (dead) return;
        raf = requestAnimationFrame(tick);
        if (document.hidden) return;
        const t = clock.getElapsedTime();
        const story = phaseRef.current;
        const p = autoRef.current ? 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.11)) : story;
        setCamera(reduce ? Math.max(story, 0.2) : p, t);
        planet.rotation.y = t * 0.03;
        const arr = dust.geometry.attributes.position.array;
        for (let i = 0; i < dustN; i++) {
          arr[i * 3] += dustVel[i * 3] * 0.016;
          arr[i * 3 + 1] += Math.sin(t * 0.4 + i) * 0.002;
          arr[i * 3 + 2] += dustVel[i * 3 + 2] * 0.016;
          if (arr[i * 3] > 8) arr[i * 3] = -8;
        }
        dust.geometry.attributes.position.needsUpdate = true;
        beacon.intensity = 1.2 + Math.sin(t * 2.2) * 0.45;
        renderer.render(scene, camera);
      };
      setCamera(phaseRef.current, 0);
      renderer.render(scene, camera);
      if (!reduce) raf = requestAnimationFrame(tick);
    }).catch(() => {});

    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      resizeObs?.disconnect();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      scene?.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
    };
  }, []);

  return <div ref={wrap} className={`mars-scene crater-scene ${className}`} aria-hidden="true" />;
}
