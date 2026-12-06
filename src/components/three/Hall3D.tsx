import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FLOOR, SIZE, floorHeight, seatDots, type TableLoad } from '@/lib/seating';
import { token } from '@/lib/tokens';

/** 1 world unit = 100 layout px, so the 3D hall is the 2D floor plan standing up. */
const U = 0.01;
const FOV = 32;

interface Props {
  loads: TableLoad[];
  openId: string | null;
  onOpen: (id: string) => void;
  stageLabel: string;
  reduced: boolean;
  resetKey: number;
}

/* ---------- shared look ---------- */

function useColors() {
  return useMemo(() => ({
    ivory: token('ivory', '#F7F6F0'), paper: token('paper', '#FFFFFF'), ink: token('ink', '#343C35'),
    sage100: token('sage-100', '#E6EBE1'), sage300: token('sage-300', '#A9B9A0'), sage600: token('sage-600', '#5E7259'), sage700: token('sage-700', '#4B5D47'),
    rose100: token('rose-100', '#F6E4E5'), rose400: token('rose-400', '#D89A9E'),
    gold500: token('gold-500', '#B08D57'), gold700: token('gold-700', '#8A6D3B'),
    terra100: token('terracotta-100', '#F5E1DE'), terra600: token('terracotta-600', '#B5564E'),
  }), []);
}

/** Faint jali lattice for the hall floor, drawn once to a canvas. */
function useFloorTexture(w: number, h: number, ivory: string, gold: string) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = ivory; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = gold; g.globalAlpha = 0.28; g.lineWidth = 1.2;
    const petal = (cx: number, cy: number, a: number) => {
      g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(10, -14, 10, -30, 0, -38); g.bezierCurveTo(-10, -30, -10, -14, 0, -4); g.stroke(); g.restore();
    };
    for (let k = 0; k < 4; k++) petal(64, 64, (k * Math.PI) / 2);
    g.beginPath(); g.arc(64, 64, 3, 0, Math.PI * 2); g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.repeat.set((w * U) / 1.28, (h * U) / 1.28);
    return tex;
  }, [w, h, ivory, gold]);
}

/** One chair: seat, back and four legs merged into a single geometry so every chair shares one draw call. */
function chairGeometry() {
  const part = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const parts = [
    part(0.17, 0.035, 0.17, 0, 0.21, 0), // seat
    part(0.17, 0.17, 0.028, 0, 0.31, -0.07), // back
    ...[[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]].map(([x, z]) => part(0.02, 0.2, 0.02, x, 0.1, z)),
  ];
  return mergeGeometries(parts)!;
}

/** Name and headcount plate that always faces the camera. */
function useLabelTexture(lines: [string, string], accent: string, ink: string, paper: string, border: string, fontReady: boolean) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 384; c.height = 160;
    const g = c.getContext('2d')!;
    const r = 28;
    g.fillStyle = paper; g.strokeStyle = border; g.lineWidth = 3;
    g.beginPath(); g.roundRect(6, 6, 372, 148, r); g.fill(); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = ink; g.font = '600 62px "Cormorant Garamond", "Noto Naskh Arabic Variable", Georgia, serif';
    g.fillText(lines[0], 192, 62, 330);
    g.fillStyle = accent; g.font = '600 40px "Manrope Variable", system-ui, sans-serif';
    g.fillText(lines[1], 192, 118, 330);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
    // fontReady re-draws once webfonts have loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines[0], lines[1], accent, ink, paper, border, fontReady]);
}

function Label({ lines, accent, position, scale = 0.78, onClick, onOver, onOut, fontReady }: {
  lines: [string, string]; accent: string; position: [number, number, number]; scale?: number; fontReady: boolean;
  onClick?: (e: ThreeEvent<MouseEvent>) => void; onOver?: (e: ThreeEvent<PointerEvent>) => void; onOut?: (e: ThreeEvent<PointerEvent>) => void;
}) {
  const c = useColors();
  const tex = useLabelTexture(lines, accent, c.ink, c.paper, c.sage300, fontReady);
  return (
    <sprite position={position} scale={[1.2 * scale, 0.5 * scale, 1]} renderOrder={10} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
      <spriteMaterial map={tex} transparent depthTest={false} toneMapped={false} />
    </sprite>
  );
}

/* ---------- tables ---------- */

function tableCenter(l: TableLoad, W: number, H: number): [number, number, number] {
  const { w, h } = SIZE[l.table.shape];
  return [(l.table.x + w / 2 - W / 2) * U, 0, (l.table.y + h / 2 - H / 2) * U];
}

function Table({ load, W, H, selected, hover, fontReady, onOpen, setHover }: {
  load: TableLoad; W: number; H: number; selected: boolean; hover: boolean; fontReady: boolean;
  onOpen: (id: string) => void; setHover: (id: string | null) => void;
}) {
  const c = useColors();
  const { table, state, seated, over } = load;
  const round = table.shape === 'round';
  const pos = tableCenter(load, W, H);
  const cloth = state === 'over' ? c.terra100 : state === 'full' ? c.sage100 : c.paper;
  const ring = state === 'over' ? c.terra600 : selected || hover ? c.gold500 : null;
  const accent = state === 'over' ? c.terra600 : state === 'full' ? c.sage700 : c.gold700;
  const sub = over > 0 ? `${seated}/${table.capacity}  +${over}` : `${seated}/${table.capacity}`;
  const { w, h } = SIZE[table.shape];
  const body = round ? 0.4 : 0;

  const hit = {
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 5) onOpen(table.id); },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(table.id); },
    onPointerOut: () => setHover(null),
  };

  return (
    <group position={pos} rotation={[0, -((table.rotation ?? 0) * Math.PI) / 180, 0]}>
      {/* soft contact shadow */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
        {round ? <circleGeometry args={[0.62, 40]} /> : <planeGeometry args={[(w - 4) * U, (h + 6) * U]} />}
        <meshBasicMaterial color="#000" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {ring && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
          {round ? <ringGeometry args={[0.66, 0.73, 64]} /> : <ringGeometry args={[0.86, 0.92, 4, 1, Math.PI / 4]} />}
          <meshBasicMaterial color={ring} transparent opacity={0.95} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* draped cloth + top */}
      <mesh position-y={0.2} {...hit}>
        {round ? <cylinderGeometry args={[body - 0.02, body + 0.05, 0.4, 48]} /> : <boxGeometry args={[(w - 28) * U, 0.4, (h - 40) * U]} />}
        <meshStandardMaterial color={cloth} roughness={0.85} emissive={hover || selected ? c.gold500 : '#000'} emissiveIntensity={hover || selected ? 0.12 : 0} />
      </mesh>
      {round ? (
        <mesh rotation-x={-Math.PI / 2} position-y={0.405}><ringGeometry args={[body - 0.03, body + 0.004, 64]} /><meshBasicMaterial color={c.gold500} /></mesh>
      ) : (
        <mesh position-y={0.4}><boxGeometry args={[(w - 28) * U + 0.012, 0.012, (h - 40) * U + 0.012]} /><meshStandardMaterial color={c.gold500} roughness={0.5} /></mesh>
      )}
      {/* centrepiece */}
      {round ? (
        <group position-y={0.41}>
          <mesh position-y={0.09}><cylinderGeometry args={[0.012, 0.012, 0.18, 8]} /><meshStandardMaterial color={c.gold500} /></mesh>
          <mesh position-y={0.22}><sphereGeometry args={[0.1, 20, 16]} /><meshStandardMaterial color={c.rose400} roughness={0.8} /></mesh>
          <mesh position={[0.06, 0.28, 0.03]}><sphereGeometry args={[0.05, 14, 12]} /><meshStandardMaterial color={c.rose100} roughness={0.8} /></mesh>
        </group>
      ) : (
        [-0.6, 0, 0.6].map((x) => (
          <mesh key={x} position={[x, 0.5, 0]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color={c.rose400} roughness={0.8} /></mesh>
        ))
      )}
      <Label lines={[table.name, sub]} accent={accent} position={[0, 1.02, 0]} fontReady={fontReady} {...{ onClick: hit.onClick, onOver: hit.onPointerOver, onOut: hit.onPointerOut }} />
    </group>
  );
}

/** Every chair in the hall as ONE instanced mesh. Filled chairs take the table's state colour. */
function Chairs({ loads, W, H, onOpen, setHover }: { loads: TableLoad[]; W: number; H: number; onOpen: (id: string) => void; setHover: (id: string | null) => void }) {
  const c = useColors();
  const invalidate = useThree((s) => s.invalidate);
  const geo = useMemo(chairGeometry, []);
  const mesh = useRef<THREE.InstancedMesh>(null);

  const chairs = useMemo(() => loads.flatMap((l) => {
    const dots = seatDots(l.table.shape, l.table.capacity);
    const { w, h } = SIZE[l.table.shape];
    const [tx, , tz] = tableCenter(l, W, H);
    const round = l.table.shape === 'round';
    return dots.map((d, i) => {
      const ox0 = (d.cx - w / 2) * U * (round ? 1.1 : 1);
      const oz0 = (d.cy - h / 2) * U * (round ? 1.1 : 1);
      // A turned table turns its chairs with it (clockwise on screen is negative yaw).
      const th = -((l.table.rotation ?? 0) * Math.PI) / 180;
      const ox = ox0 * Math.cos(th) + oz0 * Math.sin(th);
      const oz = -ox0 * Math.sin(th) + oz0 * Math.cos(th);
      // round tables: face the centre. long tables: face the table axis.
      const yaw = round ? Math.atan2(-ox, -oz) : (oz0 < 0 ? 0 : Math.PI) + th;
      const filled = i < Math.min(l.seated, l.table.capacity);
      return { x: tx + ox, z: tz + oz, yaw, tableId: l.table.id, color: !filled ? c.sage300 : l.state === 'over' ? c.terra600 : l.state === 'full' ? c.sage700 : c.sage600, scale: filled ? 1 : 0.88 };
    });
  }), [loads, W, H, c]);

  useLayoutEffect(() => {
    const m = mesh.current; if (!m) return;
    const o = new THREE.Object3D(), col = new THREE.Color();
    chairs.forEach((ch, i) => {
      o.position.set(ch.x, 0, ch.z); o.rotation.set(0, ch.yaw, 0); o.scale.setScalar(ch.scale); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(ch.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    invalidate();
  }, [chairs, invalidate]);

  if (!chairs.length) return null;
  return (
    <instancedMesh
      key={chairs.length} ref={mesh} args={[geo, undefined, chairs.length]}
      onClick={(e) => { e.stopPropagation(); if (e.delta < 5 && e.instanceId != null) onOpen(chairs[e.instanceId].tableId); }}
      onPointerOver={(e) => { e.stopPropagation(); if (e.instanceId != null) setHover(chairs[e.instanceId].tableId); }}
      onPointerOut={() => setHover(null)}
    >
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

/* ---------- room ---------- */

function Room({ W, H, stageLabel, fontReady }: { W: number; H: number; stageLabel: string; fontReady: boolean }) {
  const c = useColors();
  const floor = useFloorTexture(W, H, c.ivory, c.gold500);
  const fw = W * U, fh = H * U;
  const rim = (w: number, d: number, x: number, z: number) => (
    <mesh position={[x, 0.05, z]}><boxGeometry args={[w, 0.1, d]} /><meshStandardMaterial color={c.sage300} roughness={0.9} /></mesh>
  );
  const stageW = Math.min(fw * 0.5, 5), stageZ = -fh / 2 + 0.55;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[fw, fh]} /><meshBasicMaterial map={floor} toneMapped={false} /></mesh>
      {rim(fw + 0.2, 0.1, 0, -fh / 2 - 0.05)}{rim(fw + 0.2, 0.1, 0, fh / 2 + 0.05)}{rim(0.1, fh, -fw / 2 - 0.05, 0)}{rim(0.1, fh, fw / 2 + 0.05, 0)}

      {/* stage */}
      <group position={[0, 0, stageZ]}>
        <mesh position-y={0.1}><boxGeometry args={[stageW, 0.2, 0.9]} /><meshStandardMaterial color={c.sage700} roughness={0.8} /></mesh>
        <mesh position={[0, 0.17, 0.46]}><boxGeometry args={[stageW + 0.04, 0.05, 0.02]} /><meshStandardMaterial color={c.gold500} roughness={0.5} metalness={0.2} /></mesh>
        <mesh position={[0, 0.7, -0.4]}><boxGeometry args={[stageW * 0.8, 1.0, 0.06]} /><meshStandardMaterial color={c.sage600} roughness={0.9} /></mesh>
        <mesh position={[0, 0.7, -0.365]}><boxGeometry args={[stageW * 0.8 - 0.2, 0.8, 0.01]} /><meshStandardMaterial color={c.rose100} roughness={0.9} /></mesh>
        {[-0.45, 0.45].map((x) => (
          <group key={x} position={[x, 0.2, 0.05]}>
            <mesh position-y={0.18}><boxGeometry args={[0.7, 0.28, 0.4]} /><meshStandardMaterial color={c.rose400} roughness={0.9} /></mesh>
            <mesh position={[0, 0.42, -0.15]}><boxGeometry args={[0.7, 0.3, 0.1]} /><meshStandardMaterial color={c.rose400} roughness={0.9} /></mesh>
          </group>
        ))}
        <Label lines={[stageLabel, '']} accent={c.gold700} position={[0, 1.25, 0]} scale={0.55} fontReady={fontReady} />
      </group>
    </group>
  );
}

/* ---------- camera ---------- */

function Rig({ W, H, reduced, resetKey }: { W: number; H: number; reduced: boolean; resetKey: number }) {
  const { camera, gl, size, invalidate } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  const intro = useRef(reduced ? 1 : 0);
  const home = useRef({ d: 12, polar: 0.95 });

  // Fit the whole hall in view for the current canvas shape.
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const aspect = size.width / Math.max(1, size.height);
    const dw = (W * U * 0.52) / (t * aspect);
    const dh = (H * U * 0.56) / t;
    const d = THREE.MathUtils.clamp(Math.max(dw, dh), 7, 32);
    home.current = { d, polar: 0.82 };
    cam.fov = FOV; cam.updateProjectionMatrix();
    controls.target.set(0, 0.2, 0.1);
    controls.minDistance = 4; controls.maxDistance = d * 1.5;
    controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.3;
    controls.minAzimuthAngle = -1.1; controls.maxAzimuthAngle = 1.1;
    controls.enablePan = true; controls.screenSpacePanning = false; controls.enableDamping = !reduced; controls.dampingFactor = 0.09;
    controls.rotateSpeed = 0.7;
    intro.current = reduced ? 1 : 0;
    place(1);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H, size.width, size.height, reduced, resetKey]);

  const place = (k: number) => {
    const { d, polar } = home.current;
    const dist = d * (1 + (1 - k) * 0.4), pol = polar - (1 - k) * 0.45, az = (1 - k) * 0.5;
    camera.position.set(Math.sin(az) * Math.sin(pol) * dist, Math.cos(pol) * dist, Math.cos(az) * Math.sin(pol) * dist);
    camera.lookAt(controls.target);
  };

  useEffect(() => {
    const on = () => invalidate();
    controls.addEventListener('change', on);
    return () => { controls.removeEventListener('change', on); controls.dispose(); };
  }, [controls, invalidate]);

  useFrame((_, dt) => {
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + Math.min(dt, 0.05) / 1.2);
      const k = 1 - Math.pow(1 - intro.current, 3);
      controls.enabled = false; place(k); controls.enabled = intro.current >= 1;
      invalidate();
    }
    // Panning is allowed once zoomed in, but the view can never leave the hall.
    const lx = (W * U) / 2, lz = (H * U) / 2;
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -lx, lx);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -lz, lz);
    controls.target.y = 0.2;
    controls.update();
  });
  return null;
}

/* ---------- scene ---------- */

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts.load('600 48px "Cormorant Garamond"'), document.fonts.load('600 32px "Manrope Variable"')])
      .catch(() => undefined).finally(() => live && setReady(true));
    return () => { live = false; };
  }, []);
  return ready;
}

export default function Hall3D({ loads, openId, onOpen, stageLabel, reduced, resetKey }: Props) {
  const fontReady = useFontsReady();
  const [hover, setHoverId] = useState<string | null>(null);
  const W = FLOOR.w;
  const H = useMemo(() => floorHeight(loads.map((l) => l.table)), [loads]);

  const setHover = (id: string | null) => {
    setHoverId(id);
    document.body.style.cursor = id ? 'pointer' : '';
  };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  return (
    <Canvas dpr={[1, 1.5]} frameloop="demand" camera={{ fov: FOV, near: 0.1, far: 120, position: [0, 9, 9] }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
      <ambientLight intensity={1.7} />
      <directionalLight position={[4, 9, 6]} intensity={1.1} color="#fff4e2" />
      <directionalLight position={[-5, 4, -3]} intensity={0.35} color="#dfe8d8" />
      <Rig W={W} H={H} reduced={reduced} resetKey={resetKey} />
      <Room W={W} H={H} stageLabel={stageLabel} fontReady={fontReady} />
      <Chairs loads={loads} W={W} H={H} onOpen={onOpen} setHover={setHover} />
      {loads.map((l) => (
        <Table key={l.table.id} load={l} W={W} H={H} selected={openId === l.table.id} hover={hover === l.table.id} fontReady={fontReady} onOpen={onOpen} setHover={setHover} />
      ))}
    </Canvas>
  );
}
