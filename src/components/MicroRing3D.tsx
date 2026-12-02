import { Canvas, useFrame, useThree } from '@react-three/fiber';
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

interface RingSegmentSpec {
  id: string;
  label: string;
  startAngle: number;
  endAngle: number;
  color: string;
  emissive: string;
  roughness: number;
  metalness: number;
}

const GAP = 0.085;
const SEGMENT_SPECS: readonly RingSegmentSpec[] = [
  {
    id: 'corporate-finance',
    label: 'Corporate Finance',
    startAngle: 0 + GAP * 0.5,
    endAngle: Math.PI * 0.62 - GAP * 0.5,
    color: '#00FFA3',
    emissive: '#00FFA3',
    roughness: 0.18,
    metalness: 0.35,
  },
  {
    id: 'financial-accounting',
    label: 'Financial Accounting',
    startAngle: Math.PI * 0.62 + GAP * 0.5,
    endAngle: Math.PI * 1.18 - GAP * 0.5,
    color: '#14B8A6',
    emissive: '#0D9488',
    roughness: 0.24,
    metalness: 0.45,
  },
  {
    id: 'market-structures',
    label: 'Market Structures',
    startAngle: Math.PI * 1.18 + GAP * 0.5,
    endAngle: Math.PI * 1.64 - GAP * 0.5,
    color: '#06B6D4',
    emissive: '#0891B2',
    roughness: 0.22,
    metalness: 0.4,
  },
  {
    id: 'resource-allocation',
    label: 'Resource Allocation',
    startAngle: Math.PI * 1.64 + GAP * 0.5,
    endAngle: Math.PI * 2 - GAP * 0.5,
    color: '#334155',
    emissive: '#1E293B',
    roughness: 0.35,
    metalness: 0.72,
  },
];

interface RingScrollState {
  scale: number;
  rotationY: number;
}

function createDonutSegmentGeometry(
  startAngle: number,
  endAngle: number,
  isMobile: boolean
): THREE.ExtrudeGeometry {
  const outerR = 1.62;
  const innerR = 0.86;
  const shape = new THREE.Shape();

  shape.absarc(0, 0, outerR, startAngle, endAngle, false);
  shape.lineTo(Math.cos(endAngle) * innerR, Math.sin(endAngle) * innerR);
  shape.absarc(0, 0, innerR, endAngle, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: isMobile ? 2 : 4,
    curveSegments: isMobile ? 14 : 32,
  });

  geo.translate(0, 0, -0.21);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function MicroRingScene({
  scrollStateRef,
  hoveredIdx,
  onHoverSegment,
  isMobile,
  isSoftwareGl,
  reducedMotion,
}: {
  scrollStateRef: React.MutableRefObject<RingScrollState>;
  hoveredIdx: number | null;
  onHoverSegment: (idx: number | null) => void;
  isMobile: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const segmentRefs = useRef<Array<THREE.Mesh | null>>([]);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const segmentGeometries = useMemo(
    () =>
      SEGMENT_SPECS.map((seg) =>
        createDonutSegmentGeometry(seg.startAngle, seg.endAngle, isMobile)
      ),
    [isMobile]
  );

  useEffect(() => {
    camera.position.set(0, 3.25, 3.25);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useEffect(() => {
    return () => {
      segmentGeometries.forEach((g) => g.dispose());
    };
  }, [segmentGeometries]);

  useEffect(() => {
    if (isMobile) return;
    document.body.style.cursor = hoveredIdx !== null ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredIdx, isMobile]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const targetScale = Math.max(0.001, scrollStateRef.current.scale);
      const nextScale = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 6, dt);
      groupRef.current.scale.setScalar(nextScale);

      const idleSpin = reducedMotion ? 0 : t * 0.12;
      const targetRotY = scrollStateRef.current.rotationY + idleSpin;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        6,
        dt
      );
    }

    if (innerRingRef.current && !reducedMotion) {
      innerRingRef.current.rotation.z = -t * 0.25;
    }

    SEGMENT_SPECS.forEach((seg, idx) => {
      const mesh = segmentRefs.current[idx];
      if (!mesh) return;
      const isHovered = hoveredIdx === idx;
      const midAngle = (seg.startAngle + seg.endAngle) * 0.5;
      const pushDist = isHovered ? 0.16 : 0;
      const targetX = Math.cos(midAngle) * pushDist;
      const targetZ = -Math.sin(midAngle) * pushDist;
      const targetY = isHovered ? 0.14 : 0;

      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 8, dt);
      mesh.position.z = THREE.MathUtils.damp(mesh.position.z, targetZ, 8, dt);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, 8, dt);

      const targetSegScale = isHovered ? 1.04 : 1;
      const nextSegScale = THREE.MathUtils.damp(mesh.scale.x, targetSegScale, 8, dt);
      mesh.scale.setScalar(nextSegScale);
    });
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#94A3B8" />
      <directionalLight position={[4, 6, 3]} intensity={1.8} color="#FFFFFF" />
      <pointLight position={[-3, 3, 2]} intensity={1.6} color="#00FFA3" />
      <pointLight position={[2, -2, -3]} intensity={1.1} color="#06B6D4" />

      <group ref={groupRef} scale={[0.01, 0.01, 0.01]}>
        {/* Outer subtle calibration ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}>
          <ringGeometry args={[1.82, 1.85, isMobile ? 32 : 64]} />
          <meshBasicMaterial color="#14B8A6" transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>

        {/* Inner rotating accent ring */}
        <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <torusGeometry args={[0.64, 0.016, isMobile ? 8 : 12, isMobile ? 32 : 64]} />
          <meshBasicMaterial color="#00FFA3" transparent opacity={0.55} />
        </mesh>

        {SEGMENT_SPECS.map((seg, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <mesh
              key={seg.id}
              ref={(el) => {
                segmentRefs.current[idx] = el;
              }}
              geometry={segmentGeometries[idx]}
              onPointerOver={(e) => {
                if (isMobile || !window.matchMedia('(pointer: fine)').matches) return;
                e.stopPropagation();
                onHoverSegment(idx);
              }}
              onPointerOut={(e) => {
                if (isMobile || !window.matchMedia('(pointer: fine)').matches) return;
                e.stopPropagation();
                onHoverSegment(null);
              }}
            >
              <meshPhysicalMaterial
                color={seg.color}
                emissive={seg.emissive}
                emissiveIntensity={isHovered ? 1.35 : seg.id === 'resource-allocation' ? 0.25 : 0.45}
                roughness={seg.roughness}
                metalness={seg.metalness}
                clearcoat={0.85}
                clearcoatRoughness={0.15}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>

      {!isMobile && !isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            luminanceSmoothing={0.25}
            intensity={0.95}
          />
        </EffectComposer>
      )}
    </>
  );
}

export function MicroRing3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollStateRef = useRef<RingScrollState>({
    scale: 1,
    rotationY: 0,
  });

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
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
      ([entry]) => {
        setIsNearViewport(entry.isIntersecting);
      },
      { rootMargin: '1400px 0px' }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return;
    if (prefersReducedMotion()) {
      scrollStateRef.current = { scale: 1, rotationY: 0 };
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add('(min-width: 768px)', () => {
      scrollStateRef.current = { scale: 0, rotationY: 0 };

      gsap.to(scrollStateRef.current, {
        scale: 1,
        rotationY: Math.PI * 2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          end: 'center center',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      const title = sectionRef.current?.querySelector('[data-micro-title]');
      const lines = sectionRef.current?.querySelectorAll('[data-micro-line]');
      if (title) {
        gsap.fromTo(
          title,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: title, start: 'top 88%', once: true },
          }
        );
      }
      if (lines && lines.length > 0) {
        gsap.fromTo(
          lines,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', once: true },
          }
        );
      }
    });

    mm.add('(max-width: 767px)', () => {
      scrollStateRef.current = { scale: 1, rotationY: 0 };

      gsap.fromTo(
        scrollStateRef.current,
        { scale: 0.4, rotationY: 0 },
        {
          scale: 1,
          rotationY: Math.PI * 2,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );

      const mobileEls = sectionRef.current?.querySelectorAll('[data-micro-title], [data-micro-line]');
      if (mobileEls && mobileEls.length > 0) {
        gsap.fromTo(
          mobileEls,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'opacity',
            scrollTrigger: { trigger: sectionRef.current, start: 'top 92%', once: true },
          }
        );
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  const activeSegment = hoveredIdx !== null ? SEGMENT_SPECS[hoveredIdx] : null;

  return (
    <section
      ref={sectionRef}
      id="microeconomic-distribution"
      aria-labelledby="micro-ring-heading"
      className="flex min-h-[100dvh] items-center bg-transparent py-12 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex flex-col items-stretch gap-6 lg:flex-row lg:items-center lg:gap-12">
          {/* 3D Segmented Donut Chart (Top 50vh on mobile, Left 50% on desktop) */}
          <div className="relative z-0 h-[50vh] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#05080F] shadow-2xl touch-pan-y dark:border-white/10 lg:h-[480px] lg:w-1/2">
            {contextLost || !isNearViewport ? (
              <div className="flex h-full items-center justify-center p-6 font-mono text-xs text-teal-400">
                3D Microeconomic Ring Visualization
              </div>
            ) : (
              <Canvas
                dpr={isSoftwareGl ? 1 : [1, 1.5]}
                camera={{ position: [0, 3.25, 3.25], fov: 42, near: 0.1, far: 40 }}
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
                <MicroRingScene
                  scrollStateRef={scrollStateRef}
                  hoveredIdx={hoveredIdx}
                  onHoverSegment={setHoveredIdx}
                  isMobile={isMobile}
                  isSoftwareGl={isSoftwareGl}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            )}

            {activeSegment && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-center">
                <div className="rounded-lg border border-teal-400/30 bg-[#05080F]/90 px-3.5 py-1.5 font-mono text-xs text-slate-100 shadow-lg">
                  {activeSegment.label}
                </div>
              </div>
            )}
          </div>

          {/* Text Content (Bottom 50vh on mobile, Right 50% on desktop) */}
          <div className="relative z-10 flex min-h-[50vh] w-full flex-col justify-center rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-2xl backdrop-blur-sm dark:border-white/10 dark:bg-black/50 sm:p-9 lg:min-h-0 lg:w-1/2 lg:backdrop-blur-xl dark:lg:bg-white/[0.03]">
            <p className="font-mono text-xs tracking-wider text-emerald-700 uppercase dark:text-[#00FFA3]">
              Microeconomic Distribution
            </p>
            <h2
              id="micro-ring-heading"
              data-micro-title
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl"
            >
              Microeconomics &amp; Corporate Finance
            </h2>
            <div className="mt-6 space-y-4">
              <p
                data-micro-line
                className="text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
              >
                Evaluating market structures, resource allocation, and financial reporting.
              </p>
              <p
                data-micro-line
                className="text-sm leading-relaxed text-slate-600 dark:text-slate-400"
              >
                Integrating financial accounting, investment and risk analysis, and Excel-driven
                financial evaluation tailored for banking audit and risk management.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
