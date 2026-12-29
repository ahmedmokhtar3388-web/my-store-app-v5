import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import type { MaterialTextureSet } from './proceduralTextures';
import { createPortalSignTexture } from './proceduralTextures';

interface HallArchitectureProps {
  textures: MaterialTextureSet;
  onFloorClick?: (point: THREE.Vector3) => void;
}

const WALL_H = 10.5;
const CORRIDOR_H = 8.2;

export function HallArchitecture({ textures, onFloorClick }: HallArchitectureProps) {
  // Portal directional signs
  const signs = useMemo(() => {
    const ancient = createPortalSignTexture('قاعة بناة الحضارة', 'Ancient Civilization Wing', '#e0a952', '#1f1810');
    const science = createPortalSignTexture('قاعة رواد العلم والفكر', 'Pioneers of Science Wing', '#38bdf8', '#0d1b28');
    const literature = createPortalSignTexture('قاعة رموز الأدب والفن', 'Icons of Literature & Art', '#f59e0b', '#22140d');
    const lobbyWelcome = createPortalSignTexture('بهو الاستقبال الرئيسي', 'Grand Central Atrium', '#d4af5f', '#171512');
    return { ancient, science, literature, lobbyWelcome };
  }, []);

  useEffect(() => {
    return () => {
      signs.ancient.dispose();
      signs.science.dispose();
      signs.literature.dispose();
      signs.lobbyWelcome.dispose();
    };
  }, [signs]);

  // Shared materials for optimal draw-call & VRAM efficiency
  const mats = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({
      color: '#cfa44e',
      metalness: 0.9,
      roughness: 0.22,
    });
    const darkBronze = new THREE.MeshStandardMaterial({
      color: '#4a351d',
      metalness: 0.72,
      roughness: 0.42,
    });
    const lobbyWall = new THREE.MeshStandardMaterial({
      color: '#b8aa95',
      roughness: 0.82,
      metalness: 0.03,
    });
    const lobbyFloor = new THREE.MeshStandardMaterial({
      color: '#c4b9a6',
      map: textures.lobbyMarbleMap,
      bumpMap: textures.lobbyMarbleBump,
      bumpScale: 0.025,
      roughness: 0.28,
      metalness: 0.05,
    });
    const sandstoneWall = new THREE.MeshStandardMaterial({
      color: '#b69264',
      map: textures.sandstoneMap,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.055,
      roughness: 0.88,
      metalness: 0.02,
    });
    const sandstoneFloor = new THREE.MeshStandardMaterial({
      color: '#9b7b50',
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.03,
      roughness: 0.78,
      metalness: 0.02,
    });
    const scienceWall = new THREE.MeshStandardMaterial({
      color: '#cdd6e0',
      map: textures.scienceMarbleMap,
      bumpMap: textures.scienceMarbleBump,
      bumpScale: 0.015,
      roughness: 0.34,
      metalness: 0.08,
    });
    const scienceFloor = new THREE.MeshStandardMaterial({
      color: '#b9c6d4',
      map: textures.scienceMarbleMap,
      bumpMap: textures.scienceMarbleBump,
      bumpScale: 0.015,
      roughness: 0.22,
      metalness: 0.14,
    });
    const woodFloor = new THREE.MeshStandardMaterial({
      color: '#6b4227',
      map: textures.woodFloorMap,
      bumpMap: textures.woodFloorBump,
      bumpScale: 0.032,
      roughness: 0.42,
      metalness: 0.05,
    });
    const artWall = new THREE.MeshStandardMaterial({
      color: '#cbbca5',
      roughness: 0.78,
      metalness: 0.02,
    });
    const wainscot = new THREE.MeshStandardMaterial({
      color: '#2e1410',
      roughness: 0.52,
      metalness: 0.06,
    });
    const velvetRunner = new THREE.MeshStandardMaterial({
      color: '#4c1116',
      roughness: 0.94,
      metalness: 0.0,
    });
    const blackGranite = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.graniteObeliskMap,
      bumpMap: textures.graniteBump,
      bumpScale: 0.025,
      roughness: 0.22,
      metalness: 0.2,
    });
    const darkGranitePlain = new THREE.MeshStandardMaterial({
      color: '#171618',
      roughness: 0.26,
      metalness: 0.16,
    });
    const glassDome = new THREE.MeshPhysicalMaterial({
      color: '#9ec5e6',
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const warmGlow = new THREE.MeshBasicMaterial({ color: '#ffd98e' });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: '#5cd3ff' });
    const amberGlow = new THREE.MeshBasicMaterial({ color: '#ffb84d' });
    const skylightDay = new THREE.MeshBasicMaterial({ color: '#d8e8f8' });

    return {
      gold,
      darkBronze,
      lobbyWall,
      lobbyFloor,
      sandstoneWall,
      sandstoneFloor,
      scienceWall,
      scienceFloor,
      woodFloor,
      artWall,
      wainscot,
      velvetRunner,
      blackGranite,
      darkGranitePlain,
      glassDome,
      warmGlow,
      cyanGlow,
      amberGlow,
      skylightDay,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  // Curved wall segments for circular lobby with wide open portals at N, W, E
  // Lobby radius = 14m, portals span ~±20° around 0° (E), 90° (S? no, in cylinder theta=0 is +Z, PI/2 is +X)
  const lobbyWallArcs = useMemo(() => {
    // Three.js Cylinder theta: x = R*sin(t), z = R*cos(t)
    // South (+Z) = 0, East (+X) = PI/2, North (-Z) = PI, West (-X) = 3*PI/2
    // Each open portal ~ 0.56 rad wide (~7.8m chord at R=14)
    const halfPortal = 0.29;
    return [
      { start: -Math.PI / 2 + halfPortal, length: Math.PI / 2 - halfPortal * 2 }, // SW -> S? let's be explicit
    ];
  }, []);
  void lobbyWallArcs;

  // Explicit 4 solid curved wall quadrants around N (-Z), E (+X), W (-X) openings (South stays closed monumental facade)
  const wallQuadrants = useMemo(() => {
    const gap = 0.29; // half-angle of each open corridor doorway
    // theta: 0=+Z (South), PI/2=+X (East), PI=-Z (North), 3PI/2=-X (West)
    return [
      { start: -Math.PI / 2 + gap, len: Math.PI - gap * 2 }, // West-to-East through South (solid grand entrance wall)
      { start: Math.PI / 2 + gap, len: Math.PI / 2 - gap * 2 }, // NE curved wall
      { start: Math.PI + gap, len: Math.PI / 2 - gap * 2 }, // NW curved wall
    ];
  }, []);

  // Fluted lobby columns flanking the portals and perimeter
  const lobbyColumns = useMemo(() => {
    const angles = [
      Math.PI - 0.31,
      Math.PI + 0.31,
      Math.PI / 2 - 0.31,
      Math.PI / 2 + 0.31,
      -Math.PI / 2 - 0.31,
      -Math.PI / 2 + 0.31,
      0.38,
      -0.38,
    ];
    return angles.map((a) => ({
      x: Math.sin(a) * 12.6,
      z: Math.cos(a) * 12.6,
      key: `col-${a.toFixed(2)}`,
    }));
  }, []);

  const handleFloorPointerDown = (e: { point: THREE.Vector3; stopPropagation: () => void; delta: number }) => {
    // Only trigger click-to-move on clean clicks (not camera drags)
    if (e.delta > 6) return;
    e.stopPropagation();
    if (onFloorClick) onFloorClick(e.point);
  };

  return (
    <group name="museum-architecture">
      {/* ==================== CENTRAL LOBBY (بهو الاستقبال) ==================== */}
      <group name="lobby">
        {/* Floor disc */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          material={mats.lobbyFloor}
          onClick={handleFloorPointerDown}
        >
          <circleGeometry args={[14.2, 48]} />
        </mesh>

        {/* Decorative inlaid brass compass rings on floor (offset +0.02 Y to avoid Z-fighting) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.gold}>
          <ringGeometry args={[3.1, 3.28, 48]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.darkBronze}>
          <ringGeometry args={[6.4, 6.65, 48]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.gold}>
          <ringGeometry args={[9.8, 9.95, 48]} />
        </mesh>

        {/* Curved Lobby Perimeter Walls (open at N, W, E portals) */}
        {wallQuadrants.map((q, idx) => (
          <mesh
            key={`lobby-wall-${idx}`}
            position={[0, WALL_H / 2, 0]}
            material={mats.lobbyWall}
            receiveShadow
          >
            <cylinderGeometry args={[14.0, 14.0, WALL_H, 28, 1, true, q.start, q.len]} />
          </mesh>
        ))}

        {/* Reverse side of lobby wall cap so no hollow look */}
        {wallQuadrants.map((q, idx) => (
          <mesh
            key={`lobby-wall-in-${idx}`}
            position={[0, WALL_H / 2, 0]}
          >
            <cylinderGeometry args={[13.95, 13.95, WALL_H, 28, 1, true, q.start, q.len]} />
            <meshStandardMaterial color="#d8cfc0" roughness={0.78} side={THREE.BackSide} />
          </mesh>
        ))}

        {/* Upper cornice ring & gold trim */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H - 0.15, 0]} material={mats.gold}>
          <torusGeometry args={[13.75, 0.22, 10, 48]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.22, 0]} material={mats.darkBronze}>
          <torusGeometry args={[13.8, 0.22, 8, 48]} />
        </mesh>

        {/* Ribbed Glass Dome Ceiling */}
        <mesh position={[0, WALL_H - 0.1, 0]} material={mats.glassDome}>
          <sphereGeometry args={[13.9, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2.25]} />
        </mesh>
        {/* Outer bright sky dome backdrop above glass */}
        <mesh position={[0, WALL_H + 0.15, 0]} material={mats.skylightDay}>
          <sphereGeometry args={[14.5, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.3]} />
        </mesh>
        {/* Structural golden dome ribs */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={`dome-rib-${i}`}
            position={[0, WALL_H - 0.1, 0]}
            rotation={[0, (i * Math.PI) / 4, 0]}
            material={mats.gold}
          >
            <torusGeometry args={[13.75, 0.14, 8, 36, Math.PI]} />
          </mesh>
        ))}
        {/* Top Oculus Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H + 10.6, 0]} material={mats.warmGlow}>
          <torusGeometry args={[2.6, 0.18, 10, 32]} />
        </mesh>

        {/* 8 Fluted Classical Perimeter Columns */}
        {lobbyColumns.map((c) => (
          <group key={c.key} position={[c.x, 0, c.z]}>
            <mesh position={[0, 0.35, 0]} material={mats.darkGranitePlain} castShadow receiveShadow>
              <boxGeometry args={[1.25, 0.7, 1.25]} />
            </mesh>
            <mesh position={[0, 0.78, 0]} material={mats.gold}>
              <cylinderGeometry args={[0.56, 0.62, 0.16, 16]} />
            </mesh>
            <mesh position={[0, 5.2, 0]} material={mats.lobbyWall} castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.5, 8.7, 16]} />
            </mesh>
            <mesh position={[0, 9.68, 0]} material={mats.gold}>
              <cylinderGeometry args={[0.68, 0.44, 0.32, 16]} />
            </mesh>
            <mesh position={[0, 10.0, 0]} material={mats.darkBronze}>
              <boxGeometry args={[1.35, 0.34, 1.35]} />
            </mesh>
          </group>
        ))}

        {/* South Monumental Arch Backdrop */}
        <group position={[0, 0, 13.6]}>
          <mesh position={[0, 7.6, 0]}>
            <planeGeometry args={[6.2, 1.55]} />
            <meshBasicMaterial map={signs.lobbyWelcome} />
          </mesh>
        </group>

        {/* Directional Portal Frames & Illuminated Signs */}
        {/* North Portal -> Hall 1 Ancient Civilization */}
        <group position={[0, 0, -13.1]} rotation={[0, 0, 0]}>
          <mesh position={[-4.25, CORRIDOR_H / 2, 0]} material={mats.darkBronze}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[4.25, CORRIDOR_H / 2, 0]} material={mats.darkBronze}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0]} material={mats.gold}>
            <boxGeometry args={[9.4, 2.15, 1.15]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0.6]}>
            <planeGeometry args={[8.4, 2.1]} />
            <meshBasicMaterial map={signs.ancient} />
          </mesh>
          {/* Glowing accent lintel bar */}
          <mesh position={[0, CORRIDOR_H + 0.05, 0.62]} material={mats.warmGlow}>
            <boxGeometry args={[8.2, 0.09, 0.06]} />
          </mesh>
        </group>

        {/* West Portal -> Hall 2 Pioneers of Science */}
        <group position={[-13.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[-4.25, CORRIDOR_H / 2, 0]} material={mats.darkGranitePlain}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[4.25, CORRIDOR_H / 2, 0]} material={mats.darkGranitePlain}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0]} material={mats.darkGranitePlain}>
            <boxGeometry args={[9.4, 2.15, 1.15]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0.6]}>
            <planeGeometry args={[8.4, 2.1]} />
            <meshBasicMaterial map={signs.science} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 0.05, 0.62]} material={mats.cyanGlow}>
            <boxGeometry args={[8.2, 0.09, 0.06]} />
          </mesh>
        </group>

        {/* East Portal -> Hall 3 Literature & Art */}
        <group position={[13.1, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[-4.25, CORRIDOR_H / 2, 0]} material={mats.wainscot}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[4.25, CORRIDOR_H / 2, 0]} material={mats.wainscot}>
            <boxGeometry args={[0.65, CORRIDOR_H, 1.1]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0]} material={mats.darkBronze}>
            <boxGeometry args={[9.4, 2.15, 1.15]} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 1.05, 0.6]}>
            <planeGeometry args={[8.4, 2.1]} />
            <meshBasicMaterial map={signs.literature} />
          </mesh>
          <mesh position={[0, CORRIDOR_H + 0.05, 0.62]} material={mats.amberGlow}>
            <boxGeometry args={[8.2, 0.09, 0.06]} />
          </mesh>
        </group>

        {/* HERO CENTRAL BLACK GRANITE OBELISK (composite 8-part monument) */}
        <group name="central-obelisk" position={[0, 0, 0]}>
          {/* Soft contact shadow under plinth */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
            <planeGeometry args={[6.4, 6.4]} />
            <meshBasicMaterial map={textures.contactShadowMap} transparent depthWrite={false} opacity={0.55} />
          </mesh>
          {/* Stepped marble/granite base */}
          <mesh position={[0, 0.22, 0]} material={mats.darkGranitePlain} castShadow receiveShadow>
            <boxGeometry args={[3.9, 0.44, 3.9]} />
          </mesh>
          <mesh position={[0, 0.46, 0]} material={mats.gold}>
            <boxGeometry args={[3.96, 0.06, 3.96]} />
          </mesh>
          <mesh position={[0, 0.78, 0]} material={mats.darkGranitePlain} castShadow receiveShadow>
            <boxGeometry args={[2.9, 0.58, 2.9]} />
          </mesh>
          <mesh position={[0, 1.1, 0]} material={mats.gold}>
            <boxGeometry args={[2.98, 0.08, 2.98]} />
          </mesh>
          {/* Pedestal collar */}
          <mesh position={[0, 1.48, 0]} material={mats.darkGranitePlain} castShadow>
            <boxGeometry args={[1.95, 0.68, 1.95]} />
          </mesh>
          {/* Main tapered 4-sided black granite obelisk shaft with gold etched cartouches */}
          <mesh position={[0, 5.2, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.blackGranite} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.78, 6.8, 4]} />
          </mesh>
          {/* Golden pyramidion capstone */}
          <mesh position={[0, 9.05, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.gold} castShadow>
            <coneGeometry args={[0.6, 0.92, 4]} />
          </mesh>
          {/* Radiant golden base rim light strip */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} material={mats.warmGlow}>
            <ringGeometry args={[2.4, 2.48, 32]} />
          </mesh>
        </group>
      </group>

      {/* ==================== CORRIDORS ==================== */}
      {/* North Corridor (to Ancient Hall) */}
      <group position={[0, 0, -15.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.sandstoneFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[8.4, 6.5]} />
        </mesh>
        <mesh position={[-4.2, CORRIDOR_H / 2, 0]} material={mats.sandstoneWall}>
          <boxGeometry args={[0.4, CORRIDOR_H, 6.5]} />
        </mesh>
        <mesh position={[4.2, CORRIDOR_H / 2, 0]} material={mats.sandstoneWall}>
          <boxGeometry args={[0.4, CORRIDOR_H, 6.5]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_H, 0]} material={mats.darkBronze}>
          <planeGeometry args={[8.6, 6.5]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H - 0.05, 0]} material={mats.warmGlow}>
          <boxGeometry args={[0.25, 0.08, 5.4]} />
        </mesh>
      </group>

      {/* West Corridor (to Science Hall) */}
      <group position={[-15.5, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.scienceFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[6.5, 8.4]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H / 2, -4.2]} material={mats.scienceWall}>
          <boxGeometry args={[6.5, CORRIDOR_H, 0.4]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H / 2, 4.2]} material={mats.scienceWall}>
          <boxGeometry args={[6.5, CORRIDOR_H, 0.4]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_H, 0]} material={mats.darkGranitePlain}>
          <planeGeometry args={[6.5, 8.6]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H - 0.05, 0]} material={mats.cyanGlow}>
          <boxGeometry args={[5.4, 0.08, 0.25]} />
        </mesh>
      </group>

      {/* East Corridor (to Literature & Art Hall) */}
      <group position={[15.5, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.woodFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[6.5, 8.4]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H / 2, -4.2]} material={mats.artWall}>
          <boxGeometry args={[6.5, CORRIDOR_H, 0.4]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H / 2, 4.2]} material={mats.artWall}>
          <boxGeometry args={[6.5, CORRIDOR_H, 0.4]} />
        </mesh>
        <mesh position={[0, 1.3, -3.96]} material={mats.wainscot}>
          <boxGeometry args={[6.5, 2.6, 0.12]} />
        </mesh>
        <mesh position={[0, 1.3, 3.96]} material={mats.wainscot}>
          <boxGeometry args={[6.5, 2.6, 0.12]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_H, 0]} material={mats.wainscot}>
          <planeGeometry args={[6.5, 8.6]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H - 0.05, 0]} material={mats.amberGlow}>
          <boxGeometry args={[5.4, 0.08, 0.25]} />
        </mesh>
      </group>

      {/* ==================== HALL 1: ANCIENT CIVILIZATION (قاعة بناة الحضارة) ==================== */}
      <group name="hall-ancient" position={[0, 0, -29]}>
        {/* Sandstone floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.sandstoneFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[20.2, 22.2]} />
        </mesh>
        {/* Central golden stone aisle runner */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.darkBronze}>
          <planeGeometry args={[3.4, 21.8]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.78, 0.022, 0]} material={mats.gold}>
          <planeGeometry args={[0.14, 21.8]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.78, 0.022, 0]} material={mats.gold}>
          <planeGeometry args={[0.14, 21.8]} />
        </mesh>

        {/* Walls */}
        <mesh position={[0, WALL_H / 2, -11]} material={mats.sandstoneWall} receiveShadow>
          <boxGeometry args={[20.4, WALL_H, 0.5]} />
        </mesh>
        <mesh position={[-10, WALL_H / 2, 0]} material={mats.sandstoneWall} receiveShadow>
          <boxGeometry args={[0.5, WALL_H, 22.2]} />
        </mesh>
        <mesh position={[10, WALL_H / 2, 0]} material={mats.sandstoneWall} receiveShadow>
          <boxGeometry args={[0.5, WALL_H, 22.2]} />
        </mesh>
        {/* South wing wall flanking corridor opening */}
        <mesh position={[-7.1, WALL_H / 2, 11]} material={mats.sandstoneWall}>
          <boxGeometry args={[5.9, WALL_H, 0.5]} />
        </mesh>
        <mesh position={[7.1, WALL_H / 2, 11]} material={mats.sandstoneWall}>
          <boxGeometry args={[5.9, WALL_H, 0.5]} />
        </mesh>
        <mesh position={[0, CORRIDOR_H + (WALL_H - CORRIDOR_H) / 2, 11]} material={mats.sandstoneWall}>
          <boxGeometry args={[8.5, WALL_H - CORRIDOR_H, 0.5]} />
        </mesh>

        {/* Ceiling with warm recessed coffer beams */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, 0]}>
          <planeGeometry args={[20.2, 22.2]} />
          <meshStandardMaterial color="#3c2f1f" roughness={0.85} />
        </mesh>
        {[-7, 0, 7].map((zOff) => (
          <group key={`anc-beam-${zOff}`} position={[0, WALL_H - 0.3, zOff]}>
            <mesh material={mats.darkBronze}>
              <boxGeometry args={[19.8, 0.5, 0.6]} />
            </mesh>
            <mesh position={[0, -0.27, 0]} material={mats.warmGlow}>
              <boxGeometry args={[15.5, 0.06, 0.14]} />
            </mesh>
          </group>
        ))}

        {/* Egyptian Papyrus Columns */}
        {[
          [-8.2, -7],
          [8.2, -7],
          [-8.2, 0],
          [8.2, 0],
          [-8.2, 7],
          [8.2, 7],
        ].map(([cx, cz], idx) => (
          <group key={`papyrus-col-${idx}`} position={[cx, 0, cz]}>
            <mesh position={[0, 0.3, 0]} material={mats.darkBronze}>
              <cylinderGeometry args={[0.92, 0.98, 0.6, 16]} />
            </mesh>
            <mesh position={[0, 4.9, 0]} material={mats.sandstoneWall} castShadow>
              <cylinderGeometry args={[0.56, 0.72, 8.7, 16]} />
            </mesh>
            {/* Painted gold collar bands */}
            <mesh position={[0, 1.4, 0]} material={mats.gold}>
              <cylinderGeometry args={[0.7, 0.7, 0.14, 16]} />
            </mesh>
            <mesh position={[0, 8.4, 0]} material={mats.gold}>
              <cylinderGeometry args={[0.59, 0.59, 0.22, 16]} />
            </mesh>
            {/* Flared papyrus capital */}
            <mesh position={[0, 9.25, 0]} material={mats.sandstoneWall}>
              <cylinderGeometry args={[1.05, 0.56, 1.25, 16]} />
            </mesh>
            <mesh position={[0, 9.95, 0]} material={mats.gold}>
              <boxGeometry args={[2.0, 0.22, 2.0]} />
            </mesh>
          </group>
        ))}

        {/* Far North Winged Solar Disc Sanctuary Emblem */}
        <group position={[0, 5.2, -10.55]}>
          <mesh rotation={[0, 0, 0]} material={mats.gold}>
            <circleGeometry args={[1.25, 32]} />
          </mesh>
          <mesh position={[-3.2, 0.15, -0.08]} rotation={[0, 0, 0.12]} material={mats.gold}>
            <boxGeometry args={[4.4, 0.72, 0.15]} />
          </mesh>
          <mesh position={[3.2, 0.15, -0.08]} rotation={[0, 0, -0.12]} material={mats.gold}>
            <boxGeometry args={[4.4, 0.72, 0.15]} />
          </mesh>
          <mesh position={[0, 0, 0.06]} material={mats.warmGlow}>
            <ringGeometry args={[1.38, 1.54, 32]} />
          </mesh>
        </group>
      </group>

      {/* ==================== HALL 2: PIONEERS OF SCIENCE (قاعة رواد العلم والفكر) ==================== */}
      <group name="hall-science" position={[-29, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.scienceFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[22.2, 20.2]} />
        </mesh>
        {/* Cool cyan light floor inlays */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.9]} material={mats.cyanGlow}>
          <planeGeometry args={[20.5, 0.12]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.9]} material={mats.cyanGlow}>
          <planeGeometry args={[20.5, 0.12]} />
        </mesh>

        {/* Sleek white/grey marble walls */}
        <mesh position={[-11, WALL_H / 2, 0]} material={mats.scienceWall} receiveShadow>
          <boxGeometry args={[0.5, WALL_H, 20.4]} />
        </mesh>
        <mesh position={[0, WALL_H / 2, -10]} material={mats.scienceWall} receiveShadow>
          <boxGeometry args={[22.2, WALL_H, 0.5]} />
        </mesh>
        <mesh position={[0, WALL_H / 2, 10]} material={mats.scienceWall} receiveShadow>
          <boxGeometry args={[22.2, WALL_H, 0.5]} />
        </mesh>
        {/* East wall flanking corridor */}
        <mesh position={[11, WALL_H / 2, -7.1]} material={mats.scienceWall}>
          <boxGeometry args={[0.5, WALL_H, 5.9]} />
        </mesh>
        <mesh position={[11, WALL_H / 2, 7.1]} material={mats.scienceWall}>
          <boxGeometry args={[0.5, WALL_H, 5.9]} />
        </mesh>
        <mesh position={[11, CORRIDOR_H + (WALL_H - CORRIDOR_H) / 2, 0]} material={mats.scienceWall}>
          <boxGeometry args={[0.5, WALL_H - CORRIDOR_H, 8.5]} />
        </mesh>

        {/* Ceiling with luminous cyan arch ribs */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, 0]}>
          <planeGeometry args={[22.2, 20.2]} />
          <meshStandardMaterial color="#182536" roughness={0.5} />
        </mesh>
        {[-6.5, 0, 6.5].map((xOff) => (
          <group key={`sci-rib-${xOff}`} position={[xOff, WALL_H - 0.25, 0]}>
            <mesh material={mats.darkGranitePlain}>
              <boxGeometry args={[0.45, 0.45, 19.8]} />
            </mesh>
            <mesh position={[0, -0.25, 0]} material={mats.cyanGlow}>
              <boxGeometry args={[0.14, 0.06, 17.5]} />
            </mesh>
          </group>
        ))}

        {/* Far West Wall Futuristic Orbital Emblem */}
        <group position={[-10.6, 5.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={mats.cyanGlow}>
            <torusGeometry args={[2.3, 0.07, 10, 48]} />
          </mesh>
          <mesh rotation={[0.6, 0.4, 0]} material={mats.cyanGlow}>
            <torusGeometry args={[3.1, 0.045, 10, 48]} />
          </mesh>
          <mesh rotation={[-0.6, -0.4, 0]} material={mats.cyanGlow}>
            <torusGeometry args={[3.1, 0.045, 10, 48]} />
          </mesh>
          <mesh material={mats.darkGranitePlain}>
            <octahedronGeometry args={[0.85, 0]} />
          </mesh>
        </group>
      </group>

      {/* ==================== HALL 3: LITERATURE & ART (قاعة رموز الأدب والفن) ==================== */}
      <group name="hall-literature" position={[29, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.woodFloor} receiveShadow onClick={handleFloorPointerDown}>
          <planeGeometry args={[22.2, 20.2]} />
        </mesh>
        {/* Classic burgundy gallery runner carpet */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.velvetRunner}>
          <planeGeometry args={[20.8, 3.6]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -1.85]} material={mats.gold}>
          <planeGeometry args={[20.8, 0.1]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 1.85]} material={mats.gold}>
          <planeGeometry args={[20.8, 0.1]} />
        </mesh>

        {/* Cream plaster upper walls */}
        <mesh position={[11, WALL_H / 2, 0]} material={mats.artWall} receiveShadow>
          <boxGeometry args={[0.5, WALL_H, 20.4]} />
        </mesh>
        <mesh position={[0, WALL_H / 2, -10]} material={mats.artWall} receiveShadow>
          <boxGeometry args={[22.2, WALL_H, 0.5]} />
        </mesh>
        <mesh position={[0, WALL_H / 2, 10]} material={mats.artWall} receiveShadow>
          <boxGeometry args={[22.2, WALL_H, 0.5]} />
        </mesh>
        {/* West wall flanking corridor */}
        <mesh position={[-11, WALL_H / 2, -7.1]} material={mats.artWall}>
          <boxGeometry args={[0.5, WALL_H, 5.9]} />
        </mesh>
        <mesh position={[-11, WALL_H / 2, 7.1]} material={mats.artWall}>
          <boxGeometry args={[0.5, WALL_H, 5.9]} />
        </mesh>
        <mesh position={[-11, CORRIDOR_H + (WALL_H - CORRIDOR_H) / 2, 0]} material={mats.artWall}>
          <boxGeometry args={[0.5, WALL_H - CORRIDOR_H, 8.5]} />
        </mesh>

        {/* Rich Khedivial Dark Wood Wainscoting */}
        <mesh position={[10.68, 1.4, 0]} material={mats.wainscot}>
          <boxGeometry args={[0.14, 2.8, 20.0]} />
        </mesh>
        <mesh position={[0, 1.4, -9.68]} material={mats.wainscot}>
          <boxGeometry args={[21.8, 2.8, 0.14]} />
        </mesh>
        <mesh position={[0, 1.4, 9.68]} material={mats.wainscot}>
          <boxGeometry args={[21.8, 2.8, 0.14]} />
        </mesh>
        {/* Brass chair rail moldings */}
        <mesh position={[10.58, 2.82, 0]} material={mats.gold}>
          <boxGeometry args={[0.08, 0.1, 20.0]} />
        </mesh>
        <mesh position={[0, 2.82, -9.58]} material={mats.gold}>
          <boxGeometry args={[21.8, 0.1, 0.08]} />
        </mesh>
        <mesh position={[0, 2.82, 9.58]} material={mats.gold}>
          <boxGeometry args={[21.8, 0.1, 0.08]} />
        </mesh>

        {/* Ceiling with amber coffered chandelier strips */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, 0]}>
          <planeGeometry args={[22.2, 20.2]} />
          <meshStandardMaterial color="#2c1d14" roughness={0.78} />
        </mesh>
        {[-6, 0, 6].map((xOff) => (
          <group key={`art-lamp-${xOff}`} position={[xOff, WALL_H - 0.85, 0]}>
            <mesh position={[0, 0.45, 0]} material={mats.gold}>
              <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
            </mesh>
            <mesh material={mats.gold}>
              <torusGeometry args={[1.4, 0.08, 10, 28]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.amberGlow}>
              <torusGeometry args={[1.4, 0.03, 6, 28]} />
            </mesh>
          </group>
        ))}

        {/* Far East Wall Khedivial Gilded Arch Emblem */}
        <group position={[10.58, 4.9, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0, -0.04]} material={mats.velvetRunner}>
            <circleGeometry args={[2.35, 32, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={mats.gold}>
            <torusGeometry args={[2.42, 0.14, 10, 32, Math.PI]} />
          </mesh>
          <mesh position={[0, 0, 0.04]} material={mats.amberGlow}>
            <torusGeometry args={[1.95, 0.045, 8, 32, Math.PI]} />
          </mesh>
          <mesh position={[0, -0.05, 0.03]} material={mats.gold}>
            <boxGeometry args={[5.2, 0.14, 0.12]} />
          </mesh>
          <mesh position={[-2.42, -1.0, 0]} material={mats.gold}>
            <boxGeometry args={[0.16, 2.0, 0.12]} />
          </mesh>
          <mesh position={[2.42, -1.0, 0]} material={mats.gold}>
            <boxGeometry args={[0.16, 2.0, 0.12]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
