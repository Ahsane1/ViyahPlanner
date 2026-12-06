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
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 2);
    const k = 1 - Math.exp(-3 * dt);
    g.rotation.x += (-pointer.current.y * 0.35 + 0.15 + scroll * 0.9 - g.rotation.x) * k;
    g.rotation.y += (pointer.current.x * 0.4 + scroll * 2.4 - g.rotation.y) * k;
    const s = Math.max(0.12, 1 - scroll * 0.85) * 1.55;
    g.scale.setScalar(s);
    // Sits far behind the card and drifts toward the cursor, so it never fights the invitation for attention.
    const side = rtl ? -1 : 1;
    const homeX = wide ? -viewport.width * 0.06 * side : 0;
    g.position.x += (homeX + pointer.current.x * viewport.width * 0.22 - g.position.x) * (k * 0.6);
    g.position.y += (pointer.current.y * viewport.height * 0.16 + scroll * 0.8 - g.position.y) * (k * 0.6);
    g.position.z += (-4.2 - scroll * 3.2 - g.position.z) * k;
  });

  const lines = (geo: THREE.BufferGeometry, n: number, r: number, color: THREE.Color, opacity: number) =>
    Array.from({ length: n }, (_, i) => (
      <group key={i} rotation={[0, 0, (i / n) * Math.PI * 2]}>
        <lineLoop geometry={geo} position={[0, r, 0]}>
          <lineBasicMaterial color={color} transparent opacity={opacity} />
        </lineLoop>
      </group>
    ));

  return (
    <group ref={group} position={[0, 0, -4.2]}>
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

/** Physical wedding invitation: layered paper, wax seal, engraved lines and metallic rings. */
function WeddingObjects({ rtl }: { rtl: boolean }) {
  const card = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const pointer = usePointer();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }, delta) => {
    const progress = Math.max(0, Math.min(1.8, window.scrollY / Math.max(window.innerHeight, 1)));
    const blend = Math.min(1, progress * 1.35);
    const k = 1 - Math.exp(-4 * Math.min(delta, .05));
    const side = rtl ? -1 : 1;
    const x = viewport.width > 6.5 ? viewport.width * (.23 - blend * .46) * side : 0;
    if (card.current) {
      const g = card.current;
      g.position.lerp(target.set(x, (viewport.width > 6.5 ? .15 : -.8) + Math.sin(clock.elapsedTime * .9) * .08, -.15 + blend * .5), k);
      g.rotation.x += ((-.12 + blend * .22 - pointer.current.y * .12) - g.rotation.x) * k;
      g.rotation.y += ((-.3 + blend * .65 + pointer.current.x * .15) - g.rotation.y) * k;
      g.rotation.z += ((-.12 + blend * .24) - g.rotation.z) * k;
      g.scale.setScalar(viewport.width > 6.5 ? .9 + blend * .17 : .63);
    }
    if (rings.current) {
      const g = rings.current; g.position.set(x + side * .82, -1.08 + Math.sin(clock.elapsedTime) * .07, .7); g.rotation.y = clock.elapsedTime * .25; g.scale.setScalar(viewport.width > 6.5 ? 1 : .65);
    }
  });
  return <>
    <group ref={card} position={[0, 0, -.3]}>
      <mesh><boxGeometry args={[2.06, 2.72, .075]} /><meshStandardMaterial color="#742d41" roughness={.7} /></mesh>
      <mesh position={[0, 0, .052]}><boxGeometry args={[1.91, 2.57, .035]} /><meshStandardMaterial color="#f8e9c9" roughness={.8} /></mesh>
      <mesh position={[0, 0, -.08]} rotation={[0, 0, -.23]}><boxGeometry args={[2.15, 1.55, .07]} /><meshStandardMaterial color="#a26b4b" roughness={.7} /></mesh>
      {[[-.83,0,.025,2.3],[.83,0,.025,2.3],[0,1.15,1.68,.025],[0,-1.15,1.68,.025]].map(([x,y,w,h],i) => <mesh key={i} position={[x,y,.08]}><boxGeometry args={[w,h,.012]} /><meshStandardMaterial color="#ad793d" metalness={.6} roughness={.35} /></mesh>)}
      <mesh position={[0,.63,.09]}><torusGeometry args={[.23,.015,8,48]} /><meshStandardMaterial color="#a8783c" metalness={.65} roughness={.35}/></mesh>
      <mesh position={[0,.63,.096]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[.19,.19,.015]}/><meshStandardMaterial color="#ad793d" metalness={.5} roughness={.4}/></mesh>
      {[.18,-.02,-.25,-.39].map((y,i) => <mesh key={i} position={[0,y,.084]}><boxGeometry args={[i<2 ? 1.05 : .72,.023,.012]} /><meshStandardMaterial color={i<2 ? '#733347' : '#ae8256'} /></mesh>)}
      <mesh position={[0,-.81,.11]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.19,.21,.07,32]} /><meshStandardMaterial color="#9b394b" roughness={.4} /></mesh>
      <mesh position={[0,-.81,.15]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.13,.013,8,40]} /><meshStandardMaterial color="#e5aa74" /></mesh>
    </group>
    <group ref={rings}>
      <mesh rotation={[.5,.3,.25]}><torusGeometry args={[.30,.055,16,64]} /><meshStandardMaterial color="#e8b966" metalness={.78} roughness={.22}/></mesh>
      <mesh position={[.33,.13,.12]} rotation={[-.5,.6,-.2]}><torusGeometry args={[.28,.045,16,64]} /><meshStandardMaterial color="#ffd88e" metalness={.78} roughness={.2}/></mesh>
      <mesh position={[.33,.38,.17]}><octahedronGeometry args={[.11,0]}/><meshStandardMaterial color="#fff2d6" metalness={.2} roughness={.1}/></mesh>
    </group>
  </>;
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
        <WeddingObjects rtl={rtl} />
      </Canvas>
    </div>
  );
}
