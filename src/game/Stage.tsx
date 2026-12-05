import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { parseLevel } from '../engine/engine';
import type { Level, State, StepEvent } from '../engine/types';

const ORANGE = '#FF8A3D';

function Tiles({ level }: { level: Level }) {
  const tiles = useMemo(() => [...parseLevel(level).floor].map((k) => k.split(',').map(Number)), [level]);
  return (
    <group>
      {tiles.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]}>
          <RoundedBox args={[0.94, 0.3, 0.94]} radius={0.06} position={[0, -0.15, 0]}>
            <meshStandardMaterial color={(x + z) % 2 ? '#8EE07A' : '#7AD56A'} />
          </RoundedBox>
          <mesh position={[0, -0.5, 0]}>
            <boxGeometry args={[0.9, 0.42, 0.9]} />
            <meshStandardMaterial color="#C98B5B" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Gem({ x, z }: { x: number; z: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 1.5;
    ref.current.position.y = 0.45 + Math.sin(clock.elapsedTime * 2 + x) * 0.06;
  });
  return (
    <mesh ref={ref} position={[x, 0.45, z]} castShadow>
      <octahedronGeometry args={[0.2]} />
      <meshStandardMaterial color="#4FD1FF" emissive="#1C8FD6" emissiveIntensity={0.5} metalness={0.2} roughness={0.2} />
    </mesh>
  );
}

function Mascot({ state, event, streak }: { state: State; event: StepEvent | null; streak: number }) {
  const g = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const fallen = useRef(0);
  useFrame((_, dt) => {
    const o = g.current;
    if (!o) return;
    const k = 1 - Math.pow(0.0005, dt);
    o.position.x += (state.pos.x - o.position.x) * k;
    o.position.z += (state.pos.z - o.position.z) * k;
    fallen.current = event === 'fall' ? fallen.current + dt * 6 : 0;
    o.position.y = event === 'fall' ? -fallen.current * fallen.current : 0;
    // shortest-angle rotation toward the facing direction
    const target = -state.dir * (Math.PI / 2);
    let d = target - o.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    o.rotation.y += d * k;
    if (body.current) {
      const t = performance.now() / 1000;
      body.current.position.y = 0.32 + Math.abs(Math.sin(t * 3)) * 0.05;
    }
  });
  const flame = 0.12 + Math.min(streak, 10) * 0.025;
  return (
    <group ref={g} position={[state.pos.x, 0, state.pos.z]}>
      <group ref={body} position={[0, 0.32, 0]}>
        <RoundedBox args={[0.56, 0.56, 0.56]} radius={0.12} castShadow>
          <meshStandardMaterial color={ORANGE} />
        </RoundedBox>
        {/* face points north (-z) at dir 0 */}
        {[-0.12, 0.12].map((x) => (
          <group key={x} position={[x, 0.06, -0.285]}>
            <mesh><circleGeometry args={[0.075, 20]} /><meshBasicMaterial color="white" side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, 0, -0.005]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#2B2A6B" side={THREE.DoubleSide} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.28 + flame / 2, 0]}>
          <coneGeometry args={[0.1, flame, 12]} />
          <meshStandardMaterial color="#FFC83D" emissive="#FF7A00" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  );
}

export function Stage({ level, state, event, streak }: { level: Level; state: State; event: StepEvent | null; streak: number }) {
  const { w, h } = useMemo(() => ({ w: Math.max(...level.map.map((r) => r.length)), h: level.map.length }), [level]);
  const gems = state.gems.map((k) => k.split(',').map(Number));
  const span = Math.max(w, h);
  const cx = (w - 1) / 2, cz = (h - 1) / 2;
  return (
    <Canvas
      shadows
      orthographic
      camera={{ position: [cx + 6, 7, cz + 8], zoom: 1, near: 0.1, far: 100 }}
      key={level.id}
    >
      <Fit cx={cx} cz={cz} span={span} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 8, 3]} intensity={1.6} castShadow />
      <Tiles level={level} />
      {gems.map(([x, z]) => <Gem key={`${x},${z}`} x={x} z={z} />)}
      <Mascot state={state} event={event} streak={streak} />
    </Canvas>
  );
}

function Fit({ cx, cz, span }: { cx: number; cz: number; span: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    camera.lookAt(cx, 0, cz);
    (camera as THREE.OrthographicCamera).zoom = Math.min(size.width, size.height * 1.3) / (span + 2.4);
    camera.updateProjectionMatrix();
  }, [camera, size, cx, cz, span]);
  return null;
}
