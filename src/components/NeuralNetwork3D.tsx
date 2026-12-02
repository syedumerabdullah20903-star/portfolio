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

interface NeuralNode {
  pos: [number, number, number];
  layer: number;
  color: string;
  emissive: string;
}

interface NeuralEdge {
  fromIdx: number;
  toIdx: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  speed: number;
  phase: number;
}

const LAYER_CONFIG: ReadonlyArray<{
  x: number;
  ys: readonly number[];
  zs: readonly number[];
  color: string;
  emissive: string;
}> = [
  {
    x: -2.15,
    ys: [-1.05, -0.35, 0.35, 1.05],
    zs: [0.35, -0.25, 0.25, -0.35],
    color: '#38BDF8',
    emissive: '#06B6D4',
  },
  {
    x: -0.72,
    ys: [-1.25, -0.62, 0, 0.62, 1.25],
    zs: [-0.35, 0.45, -0.2, 0.45, -0.35],
    color: '#2DD4BF',
    emissive: '#14B8A6',
  },
  {
    x: 0.72,
    ys: [-1.05, -0.35, 0.35, 1.05],
    zs: [0.4, -0.35, 0.35, -0.4],
    color: '#10B981',
    emissive: '#00FFA3',
  },
  {
    x: 2.15,
    ys: [-0.65, 0, 0.65],
    zs: [-0.2, 0.35, -0.2],
    color: '#00FFA3',
    emissive: '#00FFA3',
  },
];

const { NEURAL_NODES, NEURAL_EDGES } = (() => {
  const nodes: NeuralNode[] = [];
  const layerIndices: number[][] = [];

  LAYER_CONFIG.forEach((layer, layerIdx) => {
    const indices: number[] = [];
    layer.ys.forEach((y, i) => {
      indices.push(nodes.length);
      nodes.push({
        pos: [layer.x, y, layer.zs[i]],
        layer: layerIdx,
        color: layer.color,
        emissive: layer.emissive,
      });
    });
    layerIndices.push(indices);
  });

  const edges: NeuralEdge[] = [];
  for (let l = 0; l < layerIndices.length - 1; l++) {
    const currentLayer = layerIndices[l];
    const nextLayer = layerIndices[l + 1];
    currentLayer.forEach((fromIdx, a) => {
      nextLayer.forEach((toIdx, b) => {
        // Connect dense meaningful pathways without clutter
        if ((a + b) % 2 === 0 || Math.abs(a - b) <= 1) {
          edges.push({
            fromIdx,
            toIdx,
            from: new THREE.Vector3(...nodes[fromIdx].pos),
            to: new THREE.Vector3(...nodes[toIdx].pos),
            speed: 0.42 + ((fromIdx + toIdx) % 4) * 0.08,
            phase: ((fromIdx * 0.31 + toIdx * 0.17) % 1),
          });
        }
      });
    });
  }

  return { NEURAL_NODES: nodes, NEURAL_EDGES: edges };
})();

const _pulsePos = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function NeuralNetworkScene({
  nodeScalesRef,
  isMobile,
  isSoftwareGl,
  reducedMotion,
}: {
  nodeScalesRef: React.MutableRefObject<number[]>;
  isMobile: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const networkGroupRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<Array<THREE.Group | null>>([]);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);

  const edgeGeo = useMemo(() => {
    const positions = new Float32Array(NEURAL_EDGES.length * 6);
    NEURAL_EDGES.forEach((edge, i) => {
      positions[i * 6] = edge.from.x;
      positions[i * 6 + 1] = edge.from.y;
      positions[i * 6 + 2] = edge.from.z;
      positions[i * 6 + 3] = edge.to.x;
      positions[i * 6 + 4] = edge.to.y;
      positions[i * 6 + 5] = edge.to.z;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      edgeGeo.dispose();
    };
  }, [edgeGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (networkGroupRef.current && !reducedMotion) {
      networkGroupRef.current.rotation.y = Math.sin(t * 0.25) * 0.22;
      networkGroupRef.current.rotation.x = Math.cos(t * 0.18) * 0.06;
    }

    // Smoothly animate each node appearing from GSAP staggered scroll progress
    for (let i = 0; i < NEURAL_NODES.length; i++) {
      const nodeGroup = nodeRefs.current[i];
      if (!nodeGroup) continue;
      const target = nodeScalesRef.current[i] ?? 0;
      const breathe = reducedMotion || target < 0.8 ? 1 : 1 + Math.sin(t * 2.2 + i * 0.6) * 0.08;
      const nextScale = THREE.MathUtils.damp(nodeGroup.scale.x, target * breathe, 7, dt);
      nodeGroup.scale.setScalar(Math.max(0.001, nextScale));
    }

    // Continuous data pulse packets traveling forward across neural synapses
    if (pulsesRef.current) {
      for (let i = 0; i < NEURAL_EDGES.length; i++) {
        const edge = NEURAL_EDGES[i];
        const fromScale = nodeScalesRef.current[edge.fromIdx] ?? 0;
        const toScale = nodeScalesRef.current[edge.toIdx] ?? 0;
        const active = Math.min(fromScale, toScale);

        if (active < 0.25) {
          _dummy.scale.setScalar(0.0001);
          _dummy.position.set(0, 0, 0);
        } else {
          const progress = reducedMotion ? 0.5 : (t * edge.speed + edge.phase) % 1;
          _pulsePos.lerpVectors(edge.from, edge.to, progress);
          _dummy.position.copy(_pulsePos);
          _dummy.scale.setScalar(active * (isMobile ? 0.85 : 1));
        }

        _dummy.updateMatrix();
        pulsesRef.current.setMatrixAt(i, _dummy.matrix);
      }
      pulsesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} color="#94A3B8" />
      <pointLight position={[-2, 2, 3]} intensity={1.6} color="#06B6D4" />
      <pointLight position={[2, -1, 3]} intensity={2.0} color="#00FFA3" />

      <group ref={networkGroupRef}>
        {/* Synaptic connections */}
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial color="#14B8A6" transparent opacity={0.28} />
        </lineSegments>

        {/* Neural Nodes across 4 layers */}
        {NEURAL_NODES.map((node, idx) => (
          <group
            key={`${node.layer}-${idx}`}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            position={node.pos}
            scale={[0.001, 0.001, 0.001]}
          >
            <mesh>
              <sphereGeometry args={[0.105, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.emissive}
                emissiveIntensity={1.65}
                roughness={0.2}
                metalness={0.35}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.175, isMobile ? 8 : 14, isMobile ? 8 : 14]} />
              <meshBasicMaterial
                color={node.emissive}
                transparent
                opacity={0.18}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Instanced traveling data pulses */}
        <instancedMesh
          ref={pulsesRef}
          args={[undefined, undefined, NEURAL_EDGES.length]}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.036, isMobile ? 6 : 10, isMobile ? 6 : 10]} />
          <meshBasicMaterial color="#E0F2FE" toneMapped={false} />
        </instancedMesh>
      </group>

      {!isMobile && !isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.85}
            luminanceSmoothing={0.25}
            intensity={1.05}
          />
        </EffectComposer>
      )}
    </>
  );
}

export function NeuralNetwork3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const nodeScalesRef = useRef<number[]>(NEURAL_NODES.map(() => 0));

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
      nodeScalesRef.current = NEURAL_NODES.map(() => 1);
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    const staggerNodes = (staggerStep: number, duration: number, start: string) => {
      const proxies = NEURAL_NODES.map((_, idx) => ({ val: 0, idx }));
      nodeScalesRef.current = NEURAL_NODES.map(() => 0);

      gsap.to(proxies, {
        val: 1,
        duration,
        stagger: staggerStep,
        ease: 'back.out(1.4)',
        onUpdate: () => {
          for (let i = 0; i < proxies.length; i++) {
            nodeScalesRef.current[i] = proxies[i].val;
          }
        },
        scrollTrigger: {
          trigger: sectionRef.current,
          start,
          once: true,
        },
      });
    };

    mm.add('(min-width: 768px)', () => {
      staggerNodes(0.055, 0.65, 'top 75%');

      const title = sectionRef.current?.querySelector('[data-neural-title]');
      const lines = sectionRef.current?.querySelectorAll('[data-neural-line]');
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
      staggerNodes(0.025, 0.35, 'top 88%');

      const mobileEls = sectionRef.current?.querySelectorAll('[data-neural-title], [data-neural-line]');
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

  return (
    <section
      ref={sectionRef}
      id="ai-predictive-modeling"
      aria-labelledby="ai-neural-heading"
      className="flex min-h-[100dvh] items-center bg-transparent py-12 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex flex-col items-stretch gap-6 lg:flex-row-reverse lg:items-center lg:gap-12">
          {/* 3D Neural Network (Top 50vh on mobile, Right 50% on desktop) */}
          <div className="relative z-0 h-[50vh] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#05080F] shadow-2xl touch-pan-y dark:border-white/10 lg:h-[480px] lg:w-1/2">
            {contextLost || !isNearViewport ? (
              <div className="flex h-full items-center justify-center p-6 font-mono text-xs text-cyan-400">
                3D Neural Network Visualization
              </div>
            ) : (
              <Canvas
                dpr={isSoftwareGl ? 1 : [1, 1.5]}
                camera={{ position: [0, 0.15, 5.2], fov: 42, near: 0.1, far: 40 }}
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
                <NeuralNetworkScene
                  nodeScalesRef={nodeScalesRef}
                  isMobile={isMobile}
                  isSoftwareGl={isSoftwareGl}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            )}
          </div>

          {/* Text Content (Bottom 50vh on mobile, Left 50% on desktop) */}
          <div className="relative z-10 flex min-h-[50vh] w-full flex-col justify-center rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-2xl backdrop-blur-sm dark:border-white/10 dark:bg-black/50 sm:p-9 lg:min-h-0 lg:w-1/2 lg:backdrop-blur-xl dark:lg:bg-white/[0.03]">
            <p className="font-mono text-xs tracking-wider text-cyan-700 uppercase dark:text-cyan-400">
              AI &amp; Predictive Modeling
            </p>
            <h2
              id="ai-neural-heading"
              data-neural-title
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl"
            >
              Artificial Intelligence
            </h2>
            <div className="mt-6 space-y-4">
              <p
                data-neural-line
                className="text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
              >
                Applying foundational AI concepts and machine learning to predictive financial
                analysis.
              </p>
              <p
                data-neural-line
                className="text-sm leading-relaxed text-slate-600 dark:text-slate-400"
              >
                Backed by Artificial Intelligence certification alongside Micro Data Mining Using
                Stata to support modern risk detection, fraud analysis, and banking audit insight.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
