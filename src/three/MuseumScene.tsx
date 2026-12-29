import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { FIGURES, type HallId, type HistoricalFigure } from '../data/figures';
import {
  buildObstacles,
  dampAngle,
  dampValue,
  detectCurrentHall,
  resolveMuseumPosition,
} from '../utils/museumMath';
import { createMuseumTextures } from './proceduralTextures';
import { HallArchitecture } from './HallArchitecture';
import { ExhibitPedestal } from './ExhibitPedestal';
import { isSoftwareGl } from './glCaps';

export interface CameraTargetRequest {
  id: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  instant?: boolean;
}

export interface VisitorTelemetry {
  x: number;
  z: number;
  yaw: number;
  hall: HallId;
}

interface MuseumSceneProps {
  started: boolean;
  selectedFigureId: string | null;
  cameraRequest: CameraTargetRequest | null;
  sensitivity: number;
  highQuality: boolean;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelectFigure: (figure: HistoricalFigure) => void;
  onVisitorMove: (info: VisitorTelemetry) => void;
  onWebGLContextLost?: () => void;
}

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;
    pmrem.dispose();
    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);
  return null;
}

/**
 * On software WebGL (SwiftShader/llvmpipe), paces frames with fenceSync + 80ms cooldown
 * so CPU rendering never starves UI input or browser compositor.
 */
function SoftwareGlPacer() {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!isSoftwareGl) return;
    let alive = true;
    let timer = 0;

    const scheduleNext = () => {
      if (!alive) return;
      const ctx = gl.getContext() as WebGL2RenderingContext;
      const sync = typeof ctx.fenceSync === 'function'
        ? ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0)
        : null;
      ctx.flush();

      const poll = () => {
        if (!alive) {
          if (sync) ctx.deleteSync(sync);
          return;
        }
        const status = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
        if (sync && status === ctx.UNSIGNALED) {
          timer = window.setTimeout(poll, 8);
        } else {
          if (sync) ctx.deleteSync(sync);
          timer = window.setTimeout(() => {
            if (!alive) return;
            invalidate();
            scheduleNext();
          }, 90);
        }
      };
      timer = window.setTimeout(poll, 8);
    };

    invalidate();
    scheduleNext();

    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [gl, invalidate]);

  return null;
}

interface RigProps {
  started: boolean;
  cameraRequest: CameraTargetRequest | null;
  sensitivity: number;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  floorClickTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  onVisitorMove: (info: VisitorTelemetry) => void;
}

function FirstPersonMuseumRig({
  started,
  cameraRequest,
  sensitivity,
  joystickRef,
  floorClickTargetRef,
  onVisitorMove,
}: RigProps) {
  const { camera, gl } = useThree();
  const obstacles = useMemo(() => buildObstacles(FIGURES), []);

  // Visitor spatial state kept in refs (zero 60Hz React re-renders)
  const posRef = useRef({ x: 0, y: 1.72, z: 10.2 });
  const yawRef = useRef(0); // 0 = looking along -Z (North toward obelisk & Ancient Hall)
  const pitchRef = useRef(0.05);
  const targetRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
  }>({ active: false, x: 0, y: 1.72, z: 10.2, yaw: 0, pitch: 0.05 });

  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const lastReportRef = useRef(0);
  const orbitAngleRef = useRef(0.25);

  // Sync incoming teleport / exhibit focus requests
  useEffect(() => {
    if (!cameraRequest) return;
    const [tx, ty, tz] = cameraRequest.position;
    const [lx, ly, lz] = cameraRequest.lookAt;
    const dx = lx - tx;
    const dy = ly - ty;
    const dz = lz - tz;
    const horiz = Math.hypot(dx, dz) || 1;
    const yaw = Math.atan2(-dx, -dz);
    const pitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.45, 0.52);

    floorClickTargetRef.current = null;

    if (cameraRequest.instant) {
      posRef.current = { x: tx, y: ty, z: tz };
      yawRef.current = yaw;
      pitchRef.current = pitch;
      targetRef.current.active = false;
    } else {
      targetRef.current = { active: true, x: tx, y: ty, z: tz, yaw, pitch };
    }
  }, [cameraRequest, floorClickTargetRef]);

  // Keyboard & drag-to-look listeners
  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!started) return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!started) return;
      if (document.pointerLockElement === dom) {
        yawRef.current -= e.movementX * 0.0024 * sensitivity;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - e.movementY * 0.002 * sensitivity,
          -0.52,
          0.62,
        );
        targetRef.current.active = false;
        floorClickTargetRef.current = null;
        return;
      }
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        yawRef.current -= dx * 0.0042 * sensitivity;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - dy * 0.0032 * sensitivity,
          -0.52,
          0.62,
        );
        targetRef.current.active = false;
      }
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, started, sensitivity, floorClickTargetRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.06);

    // 1. Live animated lobby camera orbit before user enters museum
    if (!started) {
      orbitAngleRef.current += dt * 0.14;
      const radius = 9.4;
      const cx = Math.sin(orbitAngleRef.current) * radius;
      const cz = Math.cos(orbitAngleRef.current) * radius;
      camera.position.set(cx, 3.85 + Math.sin(orbitAngleRef.current * 1.5) * 0.45, cz);
      _lookTarget.set(0, 3.15, 0);
      camera.lookAt(_lookTarget);
      return;
    }

    const keys = keysRef.current;
    const moveFwd =
      (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
      (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) +
      joystickRef.current.y;
    const moveStrafe =
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
      joystickRef.current.x;

    // 2. Manual keyboard/joystick walking overrides auto-glide
    if (Math.abs(moveFwd) > 0.05 || Math.abs(moveStrafe) > 0.05) {
      targetRef.current.active = false;
      floorClickTargetRef.current = null;

      const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 8.2 : 5.4;
      _fwd.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
      _right.crossVectors(_fwd, _up).normalize();

      const len = Math.max(1, Math.hypot(moveFwd, moveStrafe));
      const dx = ((_fwd.x * moveFwd + _right.x * moveStrafe) / len) * speed * dt;
      const dz = ((_fwd.z * moveFwd + _right.z * moveStrafe) / len) * speed * dt;

      const resolved = resolveMuseumPosition(
        posRef.current.x,
        posRef.current.z,
        posRef.current.x + dx,
        posRef.current.z + dz,
        obstacles,
      );
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;
      posRef.current.y = dampValue(posRef.current.y, 1.72, 6, dt);
    } else if (floorClickTargetRef.current) {
      // 3. Click-to-Move smooth floor glide
      const ft = floorClickTargetRef.current;
      const dx = ft.x - posRef.current.x;
      const dz = ft.z - posRef.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        floorClickTargetRef.current = null;
      } else {
        const step = Math.min(dist, 5.8 * dt);
        const resolved = resolveMuseumPosition(
          posRef.current.x,
          posRef.current.z,
          posRef.current.x + (dx / dist) * step,
          posRef.current.z + (dz / dist) * step,
          obstacles,
        );
        posRef.current.x = resolved.x;
        posRef.current.z = resolved.z;
      }
    } else if (targetRef.current.active) {
      // 4. Smooth damped camera glide for teleport / exhibit focus
      const t = targetRef.current;
      posRef.current.x = dampValue(posRef.current.x, t.x, 5.2, dt);
      posRef.current.y = dampValue(posRef.current.y, t.y, 5.2, dt);
      posRef.current.z = dampValue(posRef.current.z, t.z, 5.2, dt);
      yawRef.current = dampAngle(yawRef.current, t.yaw, 5.5, dt);
      pitchRef.current = dampValue(pitchRef.current, t.pitch, 5.5, dt);

      if (
        Math.hypot(posRef.current.x - t.x, posRef.current.z - t.z) < 0.04 &&
        Math.abs(pitchRef.current - t.pitch) < 0.01
      ) {
        t.active = false;
      }
    }

    // Apply camera transform
    camera.position.set(posRef.current.x, posRef.current.y, posRef.current.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // Throttled position reporting (~8Hz) for minimap & hall label
    const now = state.clock.elapsedTime;
    if (now - lastReportRef.current > 0.12) {
      lastReportRef.current = now;
      onVisitorMove({
        x: posRef.current.x,
        z: posRef.current.z,
        yaw: yawRef.current,
        hall: detectCurrentHall(posRef.current.x, posRef.current.z),
      });
    }
  });

  return null;
}

function MuseumInner({
  started,
  selectedFigureId,
  cameraRequest,
  sensitivity,
  highQuality,
  joystickRef,
  onSelectFigure,
  onVisitorMove,
}: Omit<MuseumSceneProps, 'onWebGLContextLost'>) {
  const textures = useMemo(() => createMuseumTextures(), []);
  const floorClickTargetRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const handleFloorClick = (point: THREE.Vector3) => {
    if (!started) return;
    floorClickTargetRef.current = point.clone();
  };

  return (
    <>
      <color attach="background" args={['#141210']} />
      <fog attach="fog" args={['#141210', 34, 88]} />

      <StudioEnvironment />
      <SoftwareGlPacer />

      {/* Warm/cool museum lighting rig (≤ 1 shadow caster + 4 hall accent lights) */}
      <hemisphereLight args={['#c8d8eb', '#3b2e1f', 0.48]} />
      <directionalLight
        position={[14, 24, 14]}
        intensity={0.72}
        color="#ffe8bf"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />

      {/* Lobby skylight warm accent */}
      <pointLight position={[0, 11.2, 0]} intensity={55} distance={34} decay={2} color="#ffe3a8" />
      {/* Hall 1: Ancient golden sanctuary light */}
      <pointLight position={[0, 8.2, -29]} intensity={60} distance={34} decay={2} color="#ffbe64" />
      {/* Hall 2: Science cool cyan gallery light */}
      <pointLight position={[-29, 8.2, 0]} intensity={62} distance={34} decay={2} color="#7dd3fc" />
      {/* Hall 3: Literature warm amber chandelier light */}
      <pointLight position={[29, 8.2, 0]} intensity={64} distance={34} decay={2} color="#ffb354" />

      <HallArchitecture textures={textures} onFloorClick={handleFloorClick} />

      {FIGURES.map((fig) => (
        <ExhibitPedestal
          key={fig.id}
          figure={fig}
          contactShadowMap={textures.contactShadowMap}
          isSelected={selectedFigureId === fig.id}
          onSelect={onSelectFigure}
        />
      ))}

      <FirstPersonMuseumRig
        started={started}
        cameraRequest={cameraRequest}
        sensitivity={sensitivity}
        joystickRef={joystickRef}
        floorClickTargetRef={floorClickTargetRef}
        onVisitorMove={onVisitorMove}
      />

      {/* Subtle bloom & ACES tone mapping on hardware GPUs */}
      {!isSoftwareGl && highQuality && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1.1} intensity={0.26} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}

export function MuseumScene(props: MuseumSceneProps) {
  const { onWebGLContextLost, highQuality } = props;

  return (
    <div className="w-full h-full absolute inset-0" data-testid="museum-canvas-wrap">
      <Canvas
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        shadows={!isSoftwareGl && highQuality}
        dpr={isSoftwareGl ? 1 : highQuality ? [1, 2] : [1, 1.25]}
        camera={{ fov: 56, near: 0.15, far: 130, position: [0, 3.8, 9.4] }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.88,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onWebGLContextLost?.();
          });
        }}
      >
        <MuseumInner
          started={props.started}
          selectedFigureId={props.selectedFigureId}
          cameraRequest={props.cameraRequest}
          sensitivity={props.sensitivity}
          highQuality={props.highQuality}
          joystickRef={props.joystickRef}
          onSelectFigure={props.onSelectFigure}
          onVisitorMove={props.onVisitorMove}
        />
      </Canvas>
    </div>
  );
}
