import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroParticles3DProps {
  reducedMotion?: boolean;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HeroParticles3D: React.FC<HeroParticles3DProps> = ({ reducedMotion = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60);
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const spriteTex = createGlowSpriteTexture();

    // Palette matching the Infopolis BID homepage
    const palette = [
      new THREE.Color('#38bdf8'), // sky
      new THREE.Color('#f472b6'), // soft pink
      new THREE.Color('#34d399'), // mint
      new THREE.Color('#a78bfa'), // violet
      new THREE.Color('#fde68a'), // warm gold accent
    ];

    const isMobile = width < 640;
    const count = isMobile ? 110 : 190;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * 22;
      const y = (Math.random() - 0.5) * 12;
      const z = (Math.random() - 0.5) * 11 - 1.5;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      basePositions[i3] = x;
      basePositions[i3 + 1] = y;
      basePositions[i3 + 2] = z;

      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      speeds[i] = 0.25 + Math.random() * 0.65;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: isMobile ? 0.34 : 0.42,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(particlesGeo, particlesMat);
    scene.add(points);

    // Subtle floating wireframe depth rings & polyhedra in background
    const depthGroup = new THREE.Group();
    const ringConfigs = [
      { radius: 2.3, color: '#38bdf8', pos: [-4.6, 1.5, -4.5], rot: [0.5, 0.4, 0], opacity: 0.16 },
      { radius: 1.7, color: '#f472b6', pos: [4.9, -1.3, -5.2], rot: [-0.4, 0.6, 0.3], opacity: 0.14 },
      { radius: 1.35, color: '#a78bfa', pos: [0.6, 2.5, -6.0], rot: [0.8, -0.3, 0.2], opacity: 0.14 },
    ];
    const floatingRings: THREE.Mesh[] = [];
    ringConfigs.forEach((cfg) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, 0.018, 8, 64),
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: cfg.opacity,
          blending: THREE.AdditiveBlending,
        })
      );
      ring.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      ring.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      depthGroup.add(ring);
      floatingRings.push(ring);
    });
    scene.add(depthGroup);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();

      if (!reducedMotion) {
        currentMouseX += (targetMouseX - currentMouseX) * 0.045;
        currentMouseY += (targetMouseY - currentMouseY) * 0.045;

        camera.position.x = currentMouseX * 0.75;
        camera.position.y = -currentMouseY * 0.45;
        camera.lookAt(0, 0, -1.5);

        const posAttr = particlesGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const phase = phases[i];
          const spd = speeds[i];
          posAttr.array[i3] = basePositions[i3] + Math.sin(t * spd * 0.6 + phase) * 0.32;
          posAttr.array[i3 + 1] = basePositions[i3 + 1] + Math.cos(t * spd * 0.5 + phase) * 0.28;
        }
        posAttr.needsUpdate = true;
        points.rotation.y = t * 0.018;

        floatingRings.forEach((ring, idx) => {
          ring.rotation.x += 0.0014 * (idx % 2 === 0 ? 1 : -1);
          ring.rotation.y += 0.0022;
        });
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      particlesGeo.dispose();
      particlesMat.dispose();
      spriteTex.dispose();
      floatingRings.forEach((ring) => {
        ring.geometry.dispose();
        (ring.material as THREE.Material).dispose();
      });
      renderer.dispose();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-6 -bottom-10 -z-10 overflow-hidden [mask-image:radial-gradient(ellipse_90%_85%_at_50%_45%,black_55%,transparent_100%)]"
    />
  );
};
