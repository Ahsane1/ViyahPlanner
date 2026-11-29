import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { token } from '@/lib/tokens';

/** Shared pointer, updated once on the window so the canvas can sit behind the text and still react. */
function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => { p.current.x = (e.clientX / window.innerWidth) * 2 - 1; p.current.y = -((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);
  return p;
}

function petalGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.55, 0.3, 0.5, 1.0, 0, 1.35);
  s.bezierCurveTo(-0.5, 1.0, -0.55, 0.3, 0, 0);
  const g = new THREE.ShapeGeometry(s, 8);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getX(i) * pos.getX(i) * 0.9); // cup the petal
  g.center();
  g.scale(0.16, 0.16, 0.16);
  g.computeVertexNormals();
  return g;
}

/** Drifting petals: one InstancedMesh, one draw call. */
function Petals({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(petalGeometry, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 4,
    rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6,
    sx: 0.3 + Math.random() * 0.9, sy: 0.3 + Math.random() * 0.9, sz: 0.2 + Math.random() * 0.6,
    fall: 0.18 + Math.random() * 0.3, sway: Math.random() * 6, scale: 0.7 + Math.random() * 0.9,
  })), [count]);

  useLayoutEffect(() => {
    const m = mesh.current; if (!m) return;
    const palette = [token('rose-400'), token('blush-200'), token('blush-200'), token('gold-500'), token('rose-100')].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) m.setColorAt(i, palette[i % palette.length]);
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame((state, delta) => {
    const m = mesh.current; if (!m) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const w = state.viewport.width * 0.6, h = state.viewport.height * 0.62;
    data.forEach((d, i) => {
      d.y -= d.fall * dt;
      if (d.y * h < -h) { d.y = 1.1; d.x = (Math.random() - 0.5) * 2; }
      d.rx += d.sx * dt; d.ry += d.sy * dt; d.rz += d.sz * dt;
      dummy.position.set(d.x * w + Math.sin(t * 0.5 + d.sway) * 0.35, d.y * h, d.z);
      dummy.rotation.set(d.rx, d.ry, d.rz);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh key={count} ref={mesh} args={[geo, undefined, count]} frustumCulled={false}>
      <meshLambertMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

function leafLoop(len: number, wid: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(wid, len * 0.3, wid * 0.7, len * 0.8, 0, len);
  s.bezierCurveTo(-wid * 0.7, len * 0.8, -wid, len * 0.3, 0, 0);
  return new THREE.BufferGeometry().setFromPoints(s.getPoints(40));
}

/** Slowly turning mandala: thin gold rings plus two rings of leaf outlines. Lines only, so it stays light and editorial. */
function OrnamentRing({ rtl }: { rtl: boolean }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const pointer = usePointer();
  const { viewport } = useThree();
  const gold = useMemo(() => new THREE.Color(token('gold-500')), []);
  const sage = useMemo(() => new THREE.Color(token('sage-500')), []);
  const g1 = useMemo(() => leafLoop(1.0, 0.26), []);
  const g2 = useMemo(() => leafLoop(0.62, 0.17), []);
  const wide = viewport.width > 6.5;

  useFrame((_, delta) => {
    const g = group.current; if (!g) return;
    const dt = Math.min(delta, 0.05);
    if (inner.current) inner.current.rotation.z += dt * 0.12;
    if (outer.current) outer.current.rotation.z -= dt * 0.06;
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
    const k = 1 - Math.exp(-3 * dt);
    g.rotation.x += (-pointer.current.y * 0.35 + 0.15 + scroll * 0.9 - g.rotation.x) * k;
    g.rotation.y += (pointer.current.x * 0.4 - g.rotation.y) * k;
    const s = 1 - scroll * 0.18;
    g.scale.setScalar(s);
    g.position.y += (scroll * 1.1 - g.position.y) * k;
  });

  const x = wide ? viewport.width * 0.22 * (rtl ? -1 : 1) : 0;
  const lines = (geo: THREE.BufferGeometry, n: number, r: number, color: THREE.Color, opacity: number) =>
    Array.from({ length: n }, (_, i) => (
      <group key={i} rotation={[0, 0, (i / n) * Math.PI * 2]}>
        <lineLoop geometry={geo} position={[0, r, 0]}>
          <lineBasicMaterial color={color} transparent opacity={opacity} />
        </lineLoop>
      </group>
    ));

  return (
    <group ref={group} position={[x, 0, -0.5]}>
      <group ref={outer}>
        {lines(g1, 24, 1.15, gold, 0.9)}
        <mesh><torusGeometry args={[1.15, 0.006, 6, 160]} /><meshBasicMaterial color={gold} /></mesh>
        <mesh><torusGeometry args={[2.35, 0.005, 6, 200]} /><meshBasicMaterial color={gold} transparent opacity={0.7} /></mesh>
      </group>
      <group ref={inner}>
        {lines(g2, 16, 0.45, sage, 0.9)}
        <mesh><torusGeometry args={[0.45, 0.006, 6, 120]} /><meshBasicMaterial color={sage} /></mesh>
        <mesh><torusGeometry args={[0.14, 0.012, 8, 48]} /><meshBasicMaterial color={gold} /></mesh>
      </group>
    </group>
  );
}

/** Hero canvas. Pauses rendering when scrolled out of view so the rest of the page stays smooth on low-end phones. */
export default function HeroScene({ rtl = false }: { rtl?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const narrow = window.innerWidth < 640;
  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 6], fov: 40 }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <ambientLight intensity={1.15} />
        <directionalLight position={[2, 3, 4]} intensity={1.4} />
        <Petals count={narrow ? 34 : 78} />
        <OrnamentRing rtl={rtl} />
      </Canvas>
    </div>
  );
}
