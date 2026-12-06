import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PlayerAvatarConfig } from '../game/knigogradTypes';
import { createPlayerAvatarMesh, PlayerAvatarHandle } from '../three/knigogradWorld';

interface AvatarPreview3DProps {
  avatar: PlayerAvatarConfig;
}

export const AvatarPreview3D: React.FC<AvatarPreview3DProps> = ({ avatar }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const avatarGroupRef = useRef<THREE.Group | null>(null);
  const currentHandleRef = useRef<PlayerAvatarHandle | null>(null);
  const dragYawRef = useRef<number>(-0.35);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 200);
    const height = Math.max(container.clientHeight, 260);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 1.12, 3.35);
    camera.lookAt(0, 0.88, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio lighting for crisp character preview
    const hemi = new THREE.HemisphereLight('#e0f2fe', '#1e1b4b', 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.65);
    keyLight.position.set(2.4, 3.8, 3.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 1.1);
    rimLight.position.set(-2.5, 2.0, -2.2);
    scene.add(rimLight);

    // Glowing cyan podium disc + ring
    const podiumGroup = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 40),
      new THREE.MeshBasicMaterial({
        color: '#0ea5e9',
        transparent: true,
        opacity: 0.22,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.004;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.018, 12, 48),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    podiumGroup.add(disc, ring);
    scene.add(podiumGroup);

    const holder = new THREE.Group();
    scene.add(holder);
    avatarGroupRef.current = holder;

    const handle = createPlayerAvatarMesh(avatar);
    holder.add(handle.root);
    currentHandleRef.current = handle;

    let dragging = false;
    let lastX = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragYawRef.current += dx * 0.014;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 200);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const current = currentHandleRef.current;
      if (current) {
        if (!dragging) {
          dragYawRef.current += 0.0025;
        }
        current.root.rotation.y = dragYawRef.current;
        current.bodyGroup.position.y = Math.sin(t * 2.1) * 0.014;
        current.headGroup.rotation.y = Math.sin(t * 1.1) * 0.06;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const holder = avatarGroupRef.current;
    if (!holder) return;
    if (currentHandleRef.current) {
      holder.remove(currentHandleRef.current.root);
    }
    const next = createPlayerAvatarMesh(avatar);
    next.root.rotation.y = dragYawRef.current;
    holder.add(next.root);
    currentHandleRef.current = next;
  }, [avatar]);

  return (
    <div className="relative w-full h-[230px] sm:h-[268px] rounded-2xl border border-cyan-400/25 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.18),rgba(10,18,52,0.85)_72%)] overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2.5 inset-x-0 text-center text-[11px] font-semibold text-cyan-200/75">
        Покрути героя мышкой или пальцем
      </div>
    </div>
  );
};
