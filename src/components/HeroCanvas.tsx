import {
  Float,
  Html,
  MeshDistortMaterial,
  Sparkles,
  Stars,
} from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { NETWORK_NODES, type NetworkNodeItem } from '../data/portfolio';
import type { PortfolioTheme } from '../hooks/useLocalStorage';
import type { Scroll3DState } from '../hooks/useScrollAnimations';

// Pre-allocated math helpers at module scope (zero GC inside useFrame)
const _packetPos = new THREE.Vector3();
const _packetQuat = new THREE.Quaternion();
const _packetScale = new THREE.Vector3(1, 1, 1);
const _packetMatrix = new THREE.Matrix4();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function CentralDistortingCore({
  reducedMotion,
  isDark,
  isMobile,
}: {
  reducedMotion: boolean;
  isDark: boolean;
  isMobile: boolean;
}) {
  const wireframeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y = -t * 0.25;
      wireframeRef.current.rotation.x = t * 0.14;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.35;
      ringRef.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.4) * 0.12;
    }
  });

  const accent = isDark ? '#00FFA3' : '#0D9488';
  const wireAccent = isDark ? '#2DD4BF' : '#0F766E';

  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[0.52, isMobile ? 2 : 4]} />
        <MeshDistortMaterial
          color="#0F766E"
          emissive={accent}
          emissiveIntensity={isDark ? 1.45 : 0.7}
          distort={reducedMotion ? 0 : isMobile ? 0.28 : 0.4}
          speed={reducedMotion ? 0 : 2.1}
          roughness={0.18}
          metalness={0.45}
          transparent
          opacity={0.82}
          toneMapped={!isDark}
        />
      </mesh>

      <mesh ref={wireframeRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color={wireAccent}
          emissive={accent}
          emissiveIntensity={isDark ? 1.25 : 0.55}
          wireframe
          transparent
          opacity={0.42}
          toneMapped={!isDark}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI * 0.38, 0, 0]}>
        <torusGeometry args={[0.92, 0.009, isMobile ? 8 : 12, isMobile ? 32 : 64]} />
        <meshBasicMaterial
          color={wireAccent}
          transparent
          opacity={0.45}
          toneMapped={!isDark}
        />
      </mesh>
    </group>
  );
}

interface EnergyNodeProps {
  node: NetworkNodeItem;
  index: number;
  isHovered: boolean;
  isConnectedToHovered: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  isDark: boolean;
  onHover: (index: number | null) => void;
}

function EnergyNode({
  node,
  index,
  isHovered,
  isConnectedToHovered,
  reducedMotion,
  isMobile,
  isDark,
  onHover,
}: EnergyNodeProps) {
  const orbGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const baseRadius = (node.size ?? 0.09) * 1.32;

  const pulsePhase = index * 1.37;
  const pulseSpeed = 1.45 + (index % 4) * 0.25;

  useFrame(({ clock }) => {
    if (!orbGroupRef.current || !ringRef.current) return;

    const activeBoost = isHovered ? 1.45 : isConnectedToHovered ? 1.18 : 1.0;

    if (reducedMotion) {
      orbGroupRef.current.scale.setScalar(activeBoost);
      return;
    }

    const t = clock.getElapsedTime();
    const breath = 1 + Math.sin(t * pulseSpeed + pulsePhase) * 0.1;
    const nextScale = THREE.MathUtils.lerp(
      orbGroupRef.current.scale.x,
      activeBoost * breath,
      0.14
    );
    orbGroupRef.current.scale.setScalar(nextScale);

    ringRef.current.rotation.z = t * 0.55 + pulsePhase;
    ringRef.current.rotation.x = Math.PI * 0.35 + Math.sin(t * 0.6 + index) * 0.25;
  });

  const emissiveIntensity = isDark
    ? isHovered
      ? 3.2
      : isConnectedToHovered
        ? 2.3
        : 1.75
    : isHovered
      ? 1.4
      : 0.7;

  const nodeColor = isDark
    ? isHovered
      ? '#CCFBF1'
      : '#2DD4BF'
    : isHovered
      ? '#0F766E'
      : '#0D9488';

  const glowColor = isDark ? '#00FFA3' : '#0D9488';

  return (
    <group position={node.position}>
      {!isMobile && (
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover(index);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onHover(isHovered ? null : index);
          }}
        >
          <sphereGeometry args={[0.3, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={orbGroupRef}>
        <mesh>
          <sphereGeometry args={[baseRadius, isMobile ? 10 : 20, isMobile ? 10 : 20]} />
          <meshStandardMaterial
            color={nodeColor}
            emissive={glowColor}
            emissiveIntensity={emissiveIntensity}
            roughness={0.15}
            metalness={0.35}
            toneMapped={!isDark}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[baseRadius * 1.65, isMobile ? 8 : 16, isMobile ? 8 : 16]} />
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={isHovered ? 0.28 : 0.14}
            depthWrite={false}
            toneMapped={!isDark}
          />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI * 0.35, 0, 0]}>
          <ringGeometry args={[baseRadius * 1.85, baseRadius * 2.05, isMobile ? 14 : 24]} />
          <meshBasicMaterial
            color={isHovered ? glowColor : nodeColor}
            transparent
            opacity={isHovered ? 0.92 : isConnectedToHovered ? 0.65 : 0.32}
            side={THREE.DoubleSide}
            toneMapped={!isDark}
          />
        </mesh>
      </group>

      {!isMobile && isHovered && (
        <Html position={[0, baseRadius * 2.3 + 0.14, 0]} center zIndexRange={[20, 0]}>
          <div className="pointer-events-none flex flex-col items-center select-none">
            <div className="rounded-lg border border-teal-400/50 bg-[#0B0F19]/95 px-3 py-1.5 text-center shadow-2xl whitespace-nowrap">
              <span className="block font-display text-xs font-semibold tracking-tight text-white">
                {node.label}
              </span>
              <span className="block font-mono text-[10px] text-[#00FFA3]">
                {node.category}
              </span>
            </div>
            <div className="h-3 w-px bg-[#00FFA3]/75" />
          </div>
        </Html>
      )}
    </group>
  );
}

function DataPackets({
  edgePairs,
  reducedMotion,
  isDark,
}: {
  edgePairs: Array<[number, number]>;
  reducedMotion: boolean;
  isDark: boolean;
}) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const count = edgePairs.length;

  useEffect(() => {
    if (!instancedRef.current) return;
    for (let i = 0; i < count; i++) {
      const [a, b] = edgePairs[i];
      const pA = NETWORK_NODES[a].position;
      const pB = NETWORK_NODES[b].position;
      const t = (i * 0.27) % 1;
      _packetPos.set(
        THREE.MathUtils.lerp(pA[0], pB[0], t),
        THREE.MathUtils.lerp(pA[1], pB[1], t),
        THREE.MathUtils.lerp(pA[2], pB[2], t)
      );
      _packetMatrix.compose(_packetPos, _packetQuat, _packetScale);
      instancedRef.current.setMatrixAt(i, _packetMatrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;
    instancedRef.current.computeBoundingSphere();
  }, [edgePairs, count]);

  useFrame(({ clock }) => {
    if (!instancedRef.current || reducedMotion) return;
    const elapsed = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const [a, b] = edgePairs[i];
      const pA = NETWORK_NODES[a].position;
      const pB = NETWORK_NODES[b].position;
      const speed = 0.22 + (i % 5) * 0.045;
      const progress = (elapsed * speed + i * 0.31) % 1;
      const t = i % 2 === 0 ? progress : 1 - progress;

      _packetPos.set(
        THREE.MathUtils.lerp(pA[0], pB[0], t),
        THREE.MathUtils.lerp(pA[1], pB[1], t),
        THREE.MathUtils.lerp(pA[2], pB[2], t)
      );
      _packetMatrix.compose(_packetPos, _packetQuat, _packetScale);
      instancedRef.current.setMatrixAt(i, _packetMatrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instancedRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[0.028, 10, 10]} />
      <meshBasicMaterial color={isDark ? '#00FFA3' : '#0D9488'} toneMapped={!isDark} />
    </instancedMesh>
  );
}

interface ConstellationSceneProps {
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  isDark: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scroll3DRef: React.MutableRefObject<Scroll3DState>;
  hoveredIndex: number | null;
  onHover: (index: number | null) => void;
}

function ConstellationScene({
  reducedMotion,
  isSoftwareGl,
  isMobile,
  isDark,
  pointerRef,
  scroll3DRef,
  hoveredIndex,
  onHover,
}: ConstellationSceneProps) {
  const scrollTransformRef = useRef<THREE.Group>(null);
  const rootGroupRef = useRef<THREE.Group>(null);
  const autoSpinGroupRef = useRef<THREE.Group>(null);
  const entranceDoneRef = useRef(false);
  const { camera, size } = useThree();

  const effectiveMobile = isMobile || size.width < 768;

  const { edgePairs, baseEdgeGeometry } = useMemo(() => {
    const pairs: Array<[number, number]> = [];
    const seen = new Set<string>();

    NETWORK_NODES.forEach((node, i) => {
      node.connections.forEach((target) => {
        const a = Math.min(i, target);
        const b = Math.max(i, target);
        const key = `${a}-${b}`;
        if (!seen.has(key) && NETWORK_NODES[target]) {
          seen.add(key);
          pairs.push([a, b]);
        }
      });
    });

    const positions = new Float32Array(pairs.length * 6);
    pairs.forEach(([a, b], idx) => {
      const pA = NETWORK_NODES[a].position;
      const pB = NETWORK_NODES[b].position;
      positions[idx * 6] = pA[0];
      positions[idx * 6 + 1] = pA[1];
      positions[idx * 6 + 2] = pA[2];
      positions[idx * 6 + 3] = pB[0];
      positions[idx * 6 + 4] = pB[1];
      positions[idx * 6 + 5] = pB[2];
    });

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    return {
      edgePairs: pairs,
      baseEdgeGeometry: edgeGeo,
    };
  }, []);

  const activeEdgeGeometry = useMemo(() => {
    if (hoveredIndex === null) return null;
    const activePairs = edgePairs.filter(
      ([a, b]) => a === hoveredIndex || b === hoveredIndex
    );
    if (activePairs.length === 0) return null;

    const positions = new Float32Array(activePairs.length * 6);
    activePairs.forEach(([a, b], idx) => {
      const pA = NETWORK_NODES[a].position;
      const pB = NETWORK_NODES[b].position;
      positions[idx * 6] = pA[0];
      positions[idx * 6 + 1] = pA[1];
      positions[idx * 6 + 2] = pA[2];
      positions[idx * 6 + 3] = pB[0];
      positions[idx * 6 + 4] = pB[1];
      positions[idx * 6 + 5] = pB[2];
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [edgePairs, hoveredIndex]);

  useEffect(() => {
    return () => {
      baseEdgeGeometry.dispose();
    };
  }, [baseEdgeGeometry]);

  useEffect(() => {
    return () => {
      activeEdgeGeometry?.dispose();
    };
  }, [activeEdgeGeometry]);

  // Responsive GSAP Hero 3D Entrance
  useEffect(() => {
    const targetZ = effectiveMobile ? 7.4 : 5.3;

    if (reducedMotion || effectiveMobile) {
      camera.position.set(0, 0, targetZ);
      if (rootGroupRef.current) {
        rootGroupRef.current.scale.setScalar(1);
      }
      entranceDoneRef.current = true;
      return;
    }

    camera.position.set(0, 0, 15);
    if (rootGroupRef.current) {
      rootGroupRef.current.scale.setScalar(0);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        entranceDoneRef.current = true;
      },
    });

    tl.to(
      camera.position,
      {
        z: targetZ,
        duration: 1.5,
        ease: 'power4.out',
      },
      0
    );

    if (rootGroupRef.current) {
      tl.to(
        rootGroupRef.current.scale,
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.35,
          ease: 'expo.out',
        },
        0.1
      );
    }

    return () => {
      tl.kill();
    };
  }, [camera, reducedMotion, effectiveMobile]);

  const connectedSet = useMemo(() => {
    const set = new Set<number>();
    if (hoveredIndex === null) return set;
    edgePairs.forEach(([a, b]) => {
      if (a === hoveredIndex) set.add(b);
      if (b === hoveredIndex) set.add(a);
    });
    return set;
  }, [edgePairs, hoveredIndex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { offsetX, scale, cameraZ, rotationBoost } = scroll3DRef.current;

    const desiredX = effectiveMobile ? 0 : offsetX;
    const desiredScale = effectiveMobile ? 0.48 : scale;
    const desiredY = effectiveMobile ? 0.4 : 0;
    const desiredCamZ = effectiveMobile ? 7.4 : cameraZ;

    if (scrollTransformRef.current) {
      scrollTransformRef.current.position.x = THREE.MathUtils.damp(
        scrollTransformRef.current.position.x,
        desiredX,
        4.5,
        dt
      );
      scrollTransformRef.current.position.y = THREE.MathUtils.damp(
        scrollTransformRef.current.position.y,
        desiredY,
        4.5,
        dt
      );
      const nextScrollScale = THREE.MathUtils.damp(
        scrollTransformRef.current.scale.x,
        desiredScale,
        4.5,
        dt
      );
      scrollTransformRef.current.scale.setScalar(nextScrollScale);
    }

    if (reducedMotion) return;

    if (autoSpinGroupRef.current) {
      const spinSpeed = hoveredIndex !== null ? 0.04 : effectiveMobile ? 0.09 : 0.14;
      autoSpinGroupRef.current.rotation.y += dt * spinSpeed;
      autoSpinGroupRef.current.rotation.x = THREE.MathUtils.damp(
        autoSpinGroupRef.current.rotation.x,
        rotationBoost * 0.25,
        3.5,
        dt
      );
    }

    // Mouse parallax tilt strictly on desktop (> 768px)
    if (rootGroupRef.current && !effectiveMobile) {
      const targetRotY = pointerRef.current.x * 0.28 + rotationBoost;
      const targetRotX = -pointerRef.current.y * 0.2;
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        4.0,
        dt
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        4.0,
        dt
      );
    }

    if (entranceDoneRef.current) {
      const targetCamX = effectiveMobile ? 0 : pointerRef.current.x * 0.28;
      const targetCamY = effectiveMobile ? 0 : pointerRef.current.y * 0.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamZ, 3.5, dt);
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.28 : 0.65} color="#8892B0" />
      <pointLight position={[0, 0, 0]} intensity={isDark ? 2.6 : 1.4} distance={9} color="#00FFA3" />
      <pointLight position={[3, 2, 3]} intensity={1.0} color="#2DD4BF" />
      <directionalLight position={[-4, 5, 4]} intensity={0.85} color="#FFFFFF" />

      {isDark && (
        <Stars
          radius={26}
          depth={24}
          count={effectiveMobile ? 350 : 1000}
          factor={2.2}
          saturation={0}
          fade
          speed={reducedMotion ? 0 : 0.4}
        />
      )}
      <Sparkles
        count={effectiveMobile ? 45 : 140}
        scale={[7.5, 5.5, 6]}
        size={effectiveMobile ? 1.5 : 2.1}
        speed={reducedMotion ? 0 : 0.35}
        opacity={isDark ? 0.6 : 0.4}
        color={isDark ? '#2DD4BF' : '#0D9488'}
      />

      <group ref={scrollTransformRef}>
        <group ref={rootGroupRef}>
          <Float
            speed={reducedMotion ? 0 : 1.5}
            rotationIntensity={reducedMotion || effectiveMobile ? 0 : 0.2}
            floatIntensity={reducedMotion ? 0 : effectiveMobile ? 0.25 : 0.45}
          >
            <group ref={autoSpinGroupRef}>
              <CentralDistortingCore
                reducedMotion={reducedMotion}
                isDark={isDark}
                isMobile={effectiveMobile}
              />

              <lineSegments geometry={baseEdgeGeometry}>
                <lineBasicMaterial
                  color={isDark ? '#14B8A6' : '#0D9488'}
                  transparent
                  opacity={isDark ? 0.34 : 0.42}
                />
              </lineSegments>

              {activeEdgeGeometry && (
                <lineSegments geometry={activeEdgeGeometry}>
                  <lineBasicMaterial
                    color={isDark ? '#00FFA3' : '#0F766E'}
                    transparent
                    opacity={0.95}
                    toneMapped={!isDark}
                  />
                </lineSegments>
              )}

              <DataPackets
                edgePairs={edgePairs}
                reducedMotion={reducedMotion}
                isDark={isDark}
              />

              {NETWORK_NODES.map((node, idx) => (
                <EnergyNode
                  key={node.id}
                  node={node}
                  index={idx}
                  isHovered={hoveredIndex === idx}
                  isConnectedToHovered={connectedSet.has(idx)}
                  reducedMotion={reducedMotion}
                  isMobile={effectiveMobile}
                  isDark={isDark}
                  onHover={onHover}
                />
              ))}
            </group>
          </Float>
        </group>
      </group>

      {isDark && !isSoftwareGl && !effectiveMobile && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            luminanceSmoothing={0.25}
            intensity={1.1}
          />
          <Vignette eskil={false} offset={0.2} darkness={0.55} />
        </EffectComposer>
      )}
    </>
  );
}

function StaticNetworkFallback({
  hoveredIndex,
  onHover,
}: {
  hoveredIndex: number | null;
  onHover: (idx: number | null) => void;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-6">
      <svg
        viewBox="-220 -180 440 360"
        className="h-full max-h-[380px] w-full max-w-[440px]"
        role="img"
        aria-label="Holographic Financial Constellation"
      >
        <circle cx="0" cy="0" r="36" fill="#0F766E" fillOpacity="0.35" stroke="#14B8A6" />
        {NETWORK_NODES.map((node, i) =>
          node.connections.map((target) => {
            if (target <= i || !NETWORK_NODES[target]) return null;
            const other = NETWORK_NODES[target];
            const active = hoveredIndex === i || hoveredIndex === target;
            return (
              <line
                key={`${i}-${target}`}
                x1={node.position[0] * 110}
                y1={-node.position[1] * 110}
                x2={other.position[0] * 110}
                y2={-other.position[1] * 110}
                stroke={active ? '#00FFA3' : '#14B8A6'}
                strokeOpacity={active ? 0.85 : 0.3}
                strokeWidth={active ? 1.5 : 1}
              />
            );
          })
        )}
        {NETWORK_NODES.map((node, idx) => {
          const cx = node.position[0] * 110;
          const cy = -node.position[1] * 110;
          const active = hoveredIndex === idx;
          return (
            <g
              key={node.id}
              onMouseEnter={() => onHover(idx)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onHover(active ? null : idx)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={active ? 8 : 5.5}
                fill={active ? '#CCFBF1' : '#14B8A6'}
              />
              {active && (
                <text
                  x={cx}
                  y={cy - 14}
                  textAnchor="middle"
                  fill="#14B8A6"
                  fontSize="11"
                  fontWeight="500"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface HeroCanvasProps {
  scroll3DRef: React.MutableRefObject<Scroll3DState>;
  theme: PortfolioTheme;
  onNodeHoverChange?: (hovered: boolean) => void;
}

export default function HeroCanvas({
  scroll3DRef,
  theme,
  onNodeHoverChange,
}: HeroCanvasProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [contextLost, setContextLost] = useState(false);
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());
  const pointerRef = useRef({ x: 0, y: 0 });
  const isDark = theme === 'dark';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => {
        window.removeEventListener('resize', checkViewport);
        mq.removeEventListener('change', onChange);
      };
    }
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Track pointer strictly on desktop fine-pointer devices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) {
      return;
    }

    const onWindowMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !window.matchMedia('(pointer: fine)').matches) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerRef.current.x = (e.clientX / w) * 2 - 1;
      pointerRef.current.y = -((e.clientY / h) * 2 - 1);
    };
    window.addEventListener('pointermove', onWindowMove);
    return () => window.removeEventListener('pointermove', onWindowMove);
  }, [isMobile]);

  const handleHover = (idx: number | null) => {
    setHoveredIndex(idx);
    onNodeHoverChange?.(idx !== null);
  };

  return (
    <div
      className={`fixed inset-0 z-0 h-[100dvh] w-full transition-colors duration-300 pointer-events-none md:pointer-events-auto touch-pan-y ${
        isDark
          ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-900/20 via-[#050505] to-[#050505]'
          : 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-100/60 via-[#F8FAFC] to-[#F1F5F9]'
      }`}
      aria-label="Persistent 3D Holographic Financial Constellation Background"
    >
      {contextLost ? (
        <StaticNetworkFallback hoveredIndex={hoveredIndex} onHover={handleHover} />
      ) : (
        <Canvas
          dpr={isSoftwareGl ? 1 : [1, 1.5]}
          camera={{ position: [0, 0, isMobile ? 7.4 : 15], fov: isMobile ? 38 : 44, near: 0.1, far: 60 }}
          style={{ touchAction: 'pan-y', pointerEvents: isMobile ? 'none' : 'auto' }}
          gl={{
            antialias: !isSoftwareGl && !isMobile,
            powerPreference: 'high-performance',
            alpha: true,
          }}
          onCreated={({ gl }) => {
            const canvasEl = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => setContextLost(false);
            canvasEl.addEventListener('webglcontextlost', onLost, false);
            canvasEl.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <ConstellationScene
            reducedMotion={reducedMotion}
            isSoftwareGl={isSoftwareGl}
            isMobile={isMobile}
            isDark={isDark}
            pointerRef={pointerRef}
            scroll3DRef={scroll3DRef}
            hoveredIndex={hoveredIndex}
            onHover={handleHover}
          />
        </Canvas>
      )}
    </div>
  );
}
