import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { token } from '@/lib/tokens';
import { useWedding } from '@/stores/weddingStore';

const W = 3.2, H = 2.2, FLAP = 1.25;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function cardTexture(bride: string, groom: string) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 440;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    const x = c.getContext('2d')!;
    x.fillStyle = token('paper'); x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = token('gold-500'); x.lineWidth = 2; x.strokeRect(18, 18, c.width - 36, c.height - 36);
    x.lineWidth = 1; x.globalAlpha = 0.5; x.strokeRect(28, 28, c.width - 56, c.height - 56); x.globalAlpha = 1;
    x.textAlign = 'center'; x.fillStyle = token('ink');
    x.font = '500 62px "Cormorant Garamond", Georgia, serif';
    x.fillText(bride, c.width / 2, 170);
    x.fillStyle = token('gold-500'); x.font = 'italic 500 50px "Cormorant Garamond", Georgia, serif';
    x.fillText('&', c.width / 2, 235);
    x.fillStyle = token('ink'); x.font = '500 62px "Cormorant Garamond", Georgia, serif';
    x.fillText(groom, c.width / 2, 305);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.load('500 62px "Cormorant Garamond"').then(draw).catch(() => {});
  return tex;
}

function Envelope({ open }: { open: boolean }) {
  const root = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const card = useRef<THREE.Mesh>(null);
  const seal = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const { bride, groom } = useWedding();
  const tex = useMemo(() => cardTexture(bride, groom), [bride, groom]);
  useEffect(() => () => tex.dispose(), [tex]);

  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => { pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);

  const colors = useMemo(() => ({ back: token('sage-700'), front: token('sage-600'), gold: token('gold-500') }), []);
  const flapGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(0, -FLAP); s.closePath(); return new THREE.ShapeGeometry(s); }, []);
  const pocketGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -H / 2); s.lineTo(W / 2, -H / 2); s.lineTo(W / 2, H / 2); s.lineTo(0, H / 2 - FLAP * 0.88); s.lineTo(-W / 2, H / 2); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = open ? 1 : 0;
    progress.current += (target - progress.current) * (1 - Math.exp(-3.2 * dt));
    const p = progress.current;
    const t = state.clock.elapsedTime;

    if (hinge.current) {
      const f = smooth(0, 0.55, p);
      hinge.current.rotation.x = -f * Math.PI;                       // lifts toward the viewer, then over
      hinge.current.position.z = 0.06 - 0.14 * smooth(0.35, 0.6, p);  // ends up behind the card
    }
    if (seal.current) seal.current.scale.setScalar(1 - smooth(0, 0.12, p));
    if (card.current) {
      const r = smooth(0.4, 1, p);
      card.current.position.y = r * 1.0;
      card.current.position.z = 0.02 + r * 0.01;
    }
    if (root.current) {
      const k = 1 - Math.exp(-4 * dt);
      const bob = open ? 0 : Math.sin(t * 1.4) * 0.05;
      root.current.position.y += (bob - root.current.position.y) * k;
      root.current.rotation.y += (pointer.current.x * 0.3 - root.current.rotation.y) * k;
      root.current.rotation.x += (-pointer.current.y * 0.2 + 0.06 - root.current.rotation.x) * k;
    }
  });

  return (
    <group ref={root}>
      <mesh position={[0, 0, 0]}><planeGeometry args={[W, H]} /><meshLambertMaterial color={colors.back} /></mesh>
      <mesh ref={card} position={[0, 0, 0.02]}><planeGeometry args={[W - 0.3, H - 0.3]} /><meshBasicMaterial map={tex} /></mesh>
      <mesh geometry={pocketGeo} position={[0, 0, 0.04]}><meshLambertMaterial color={colors.front} side={THREE.DoubleSide} /></mesh>
      <group ref={hinge} position={[0, H / 2, 0.06]}>
        <mesh geometry={flapGeo}><meshLambertMaterial color={colors.front} side={THREE.FrontSide} /></mesh>
        <mesh geometry={flapGeo}><meshLambertMaterial color={colors.back} side={THREE.BackSide} /></mesh>
        <mesh ref={seal} position={[0, -FLAP + 0.12, 0.02]}><circleGeometry args={[0.26, 32]} /><meshLambertMaterial color={colors.gold} /></mesh>
      </group>
    </group>
  );
}

/** Sealed envelope in WebGL. `open` drives the flap and card; the parent decides when to swap to the real invitation. */
export default function Envelope3D({ open }: { open: boolean }) {
  return (
    <div className="h-72 w-[min(92vw,26rem)]" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 30 }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <ambientLight intensity={1.3} />
        <directionalLight position={[2, 3, 5]} intensity={0.9} />
        <Envelope open={open} />
      </Canvas>
    </div>
  );
}
