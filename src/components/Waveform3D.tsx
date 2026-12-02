import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../hooks/useScrollAnimations';
import { detectSoftwareWebGL } from '../utils/webgl';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const _orbPos = new THREE.Vector3();

function WaveformScene({
  drawProgressRef,
  isMobile,
  isSoftwareGl,
  reducedMotion,
}: {
  drawProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const orbRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const tubeGeoRef = useRef<THREE.TubeGeometry>(null);

  const radialSegments = isMobile ? 6 : 10;
  const { curve, tubeGeometry, tickGeometry } = useMemo(() => {
    const controlPoints: THREE.Vector3[] = [];
    const sampleCount = 26;
    for (let i = 0; i < sampleCount; i++) {
      const u = i / (sampleCount - 1);
      const x = -2.4 + u * 4.8;
      const y = Math.sin(u * Math.PI * 3.2) * 0.72 + Math.cos(u * Math.PI * 1.4) * 0.25;
      const z = Math.cos(u * Math.PI * 2.5) * 0.55;
      controlPoints.push(new THREE.Vector3(x, y, z));
    }

    const waveCurve = new THREE.CatmullRomCurve3(controlPoints);
    const tubularSegments = isMobile ? 64 : 140;
    const tubeGeo = new THREE.TubeGeometry(waveCurve, tubularSegments, 0.032, radialSegments, false);

    // Subtle vertical baseline ticks anchoring the waveform in 3D space
    const tickVerts: number[] = [];
    for (let i = 0; i <= 14; i++) {
      const pt = waveCurve.getPointAt(i / 14);
      tickVerts.push(pt.x, -1.15, pt.z, pt.x, pt.y, pt.z);
    }
    const ticksGeo = new THREE.BufferGeometry();
    ticksGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickVerts, 3));

    return { curve: waveCurve, tubeGeometry: tubeGeo, tickGeometry: ticksGeo };
  }, [isMobile, radialSegments]);

  useEffect(() => {
    return () => {
      tubeGeometry.dispose();
      tickGeometry.dispose();
    };
  }, [tubeGeometry, tickGeometry]);

  useFrame(({ clock }) => {
    const totalIndices = tubeGeometry.index ? tubeGeometry.index.count : 0;
    const progress = THREE.MathUtils.clamp(drawProgressRef.current, 0.02, 1);

    if (tubeGeoRef.current && totalIndices > 0) {
      const radialStride = radialSegments * 6;
      const rawCount = Math.floor(progress * totalIndices);
      const alignedCount = Math.min(
        totalIndices,
        Math.max(radialStride, Math.floor(rawCount / radialStride) * radialStride)
      );
      tubeGeoRef.current.setDrawRange(0, alignedCount);
    }

    if (orbRef.current && haloRef.current) {
      const t = reducedMotion ? 0.65 : (clock.getElapsedTime() * 0.22) % 1;
      const clampedT = Math.min(t, progress);
      curve.getPointAt(clampedT, _orbPos);
      orbRef.current.position.copy(_orbPos);
      haloRef.current.position.copy(_orbPos);
    }
  });

  return (
    <>
      <ambientLight intensity={0.35} color="#94A3B8" />
      <pointLight position={[0, 1.5, 2.5]} intensity={2.0} color="#38BDF8" />
      <pointLight position={[-2, -1, 1]} intensity={1.2} color="#06B6D4" />

      {/* Subtle baseline floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.16, 0]}>
        <planeGeometry args={[5.4, 2.4]} />
        <meshStandardMaterial color="#060B16" roughness={0.7} metalness={0.3} />
      </mesh>

      {/* Vertical reference lines */}
      <lineSegments geometry={tickGeometry}>
        <lineBasicMaterial color="#0EA5E9" transparent opacity={0.22} />
      </lineSegments>

      {/* Glowing Neon Cyan/Blue Waveform Tube */}
      <mesh geometry={tubeGeometry}>
        <primitive object={tubeGeometry} ref={tubeGeoRef} attach="geometry" />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#06B6D4"
          emissiveIntensity={1.65}
          roughness={0.2}
          metalness={0.4}
          toneMapped={false}
        />
      </mesh>

      {/* Continuously traveling glowing orb along the drawn waveform */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.095, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
        <meshBasicMaterial color="#E0F2FE" toneMapped={false} />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.17, isMobile ? 8 : 16, isMobile ? 8 : 16]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.32} depthWrite={false} toneMapped={false} />
      </mesh>

      {!isMobile && !isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            luminanceSmoothing={0.25}
            intensity={1.1}
          />
        </EffectComposer>
      )}
    </>
  );
}

export function Waveform3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const drawProgressRef = useRef(1);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener('resize', onResize);
    setReducedMotion(prefersReducedMotion());
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return;
    if (!('IntersectionObserver' in window)) {
      setIsNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsNearViewport(entry.isIntersecting),
      { rootMargin: '1400px 0px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current || prefersReducedMotion()) {
      drawProgressRef.current = 1;
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add('(min-width: 768px)', () => {
      drawProgressRef.current = 0.05;
      gsap.to(drawProgressRef, {
        current: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          end: 'center center',
          scrub: 0.6,
        },
      });
    });

    mm.add('(max-width: 767px)', () => {
      drawProgressRef.current = 0.05;
      gsap.to(drawProgressRef, {
        current: 1,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="economic-flow"
      aria-labelledby="economic-flow-heading"
      className="flex min-h-[100dvh] items-center bg-transparent py-12 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex flex-col items-stretch gap-6 lg:flex-row lg:items-center lg:gap-12">
          {/* 3D Waveform Line Graph (Top 50vh on mobile, Left 50% on desktop) */}
          <div className="relative z-0 h-[50vh] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#05080F] shadow-2xl touch-pan-y dark:border-white/10 lg:h-[480px] lg:w-1/2">
            {contextLost || !isNearViewport ? (
              <div className="flex h-full items-center justify-center p-6 font-mono text-xs text-cyan-400">
                3D Economic Flow Visualization
              </div>
            ) : (
              <Canvas
                dpr={isSoftwareGl ? 1 : [1, 1.5]}
                camera={{ position: [0, 0.55, 4.7], fov: 42, near: 0.1, far: 40 }}
                style={{ touchAction: 'pan-y', pointerEvents: isMobile ? 'none' : 'auto' }}
                gl={{ antialias: !isSoftwareGl && !isMobile, powerPreference: 'high-performance' }}
                onCreated={({ gl }) => {
                  const el = gl.domElement;
                  el.addEventListener('webglcontextlost', (e) => {
                    e.preventDefault();
                    setContextLost(true);
                  });
                  el.addEventListener('webglcontextrestored', () => setContextLost(false));
                }}
              >
                <color attach="background" args={['#05080F']} />
                <WaveformScene
                  drawProgressRef={drawProgressRef}
                  isMobile={isMobile}
                  isSoftwareGl={isSoftwareGl}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            )}
          </div>

          {/* Text Content (Bottom 50vh on mobile, Right 50% on desktop) */}
          <div className="relative z-10 flex min-h-[50vh] w-full flex-col justify-center rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-2xl backdrop-blur-sm dark:border-white/10 dark:bg-black/50 sm:p-9 lg:min-h-0 lg:w-1/2 lg:backdrop-blur-xl dark:lg:bg-white/[0.03]">
            <p className="font-mono text-xs tracking-wider text-cyan-700 uppercase dark:text-cyan-400">
              Economic Flow
            </p>
            <h2
              id="economic-flow-heading"
              data-reveal-title
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl"
            >
              Data Mining &amp; Economic Analysis
            </h2>
            <div data-reveal-lines className="mt-6 space-y-4">
              <p
                data-reveal-line
                className="text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
              >
                Applying BS Economics &amp; Finance training from Minhaj University Lahore together
                with Micro Data Mining Using Stata and Artificial Intelligence credentials.
              </p>
              <p
                data-reveal-line
                className="text-sm leading-relaxed text-slate-600 dark:text-slate-400"
              >
                Translating raw microdata and macroeconomic signals into structured research and
                clear audit-ready reports.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
