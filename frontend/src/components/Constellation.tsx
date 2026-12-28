// AMANA — hero constellation (Three.js).
// 7 category hubs, orbiting record nodes (amber highlights + blue),
// 220 dust points, slow rotation + pointer parallax. Static under
// reduced motion. Pixel ratio capped at 1.75. Full cleanup on unmount.

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const HUB_POSITIONS: [number, number, number][] = [
  [-3.4, 1.6, -1.2],
  [-1.2, 2.2, 0.4],
  [1.4, 1.8, -0.8],
  [3.4, 1.2, 0.6],
  [-2.4, -1.4, 0.8],
  [0.4, -1.8, -0.6],
  [2.8, -1.2, 1.0],
];

export default function Constellation() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.z = 9;

    const group = new THREE.Group();
    scene.add(group);

    const hubGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const hubMat = new THREE.MeshBasicMaterial({ color: 0x2457d6 });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa });

    const orbiters: { mesh: THREE.Mesh; hub: THREE.Vector3; angle: number; speed: number; radius: number }[] = [];
    HUB_POSITIONS.forEach((pos, i) => {
      const hub = new THREE.Mesh(hubGeo, hubMat);
      hub.position.set(...pos);
      group.add(hub);
      const count = i % 2 === 0 ? 3 : 2;
      for (let j = 0; j < count; j++) {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 12, 12),
          (i + j) % 3 === 0 ? amberMat : blueMat,
        );
        group.add(mesh);
        orbiters.push({
          mesh,
          hub: new THREE.Vector3(...pos),
          angle: (j / count) * Math.PI * 2,
          speed: 0.15 + j * 0.05,
          radius: 0.7 + (j % 2) * 0.35,
        });
      }
    });

    // 220 dust points.
    const dustCount = 220;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.045, transparent: true, opacity: 0.7 }),
    );
    group.add(dust);

    let pointerX = 0;
    let pointerY = 0;
    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.4;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.3;
    };
    window.addEventListener('pointermove', onPointer);

    const onResize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const render = (time: number) => {
      orbiters.forEach((o) => {
        const a = o.angle + time * 0.0004 * o.speed;
        o.mesh.position.set(
          o.hub.x + Math.cos(a) * o.radius,
          o.hub.y + Math.sin(a) * o.radius * 0.6,
          o.hub.z + Math.sin(a * 0.7) * 0.3,
        );
      });
      group.rotation.y = time * 0.00006 + pointerX;
      group.rotation.x = pointerY * 0.5;
      renderer.render(scene, camera);
    };

    let raf = 0;
    if (reduced) {
      render(0);
    } else {
      const tick = (time: number) => {
        render(time);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      dustGeo.dispose();
      hubGeo.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden />;
}
