import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HistoricalFigure } from '../data/figures';
import { createNameplateTexture } from './proceduralTextures';

interface ExhibitPedestalProps {
  figure: HistoricalFigure;
  contactShadowMap: THREE.CanvasTexture;
  isSelected: boolean;
  onSelect: (figure: HistoricalFigure) => void;
}

export function ExhibitPedestal({
  figure,
  contactShadowMap,
  isSelected,
  onSelect,
}: ExhibitPedestalProps) {
  const [hovered, setHovered] = useState(false);
  const sculptureRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [portraitTex, setPortraitTex] = useState<THREE.Texture | null>(null);

  // Load portrait oil painting texture safely for exhibits that have one
  useEffect(() => {
    if (!figure.portraitUrl) {
      setPortraitTex(null);
      return;
    }
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      figure.portraitUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setPortraitTex(tex);
      },
      undefined,
      () => {
        if (active) setPortraitTex(null);
      },
    );
    return () => {
      active = false;
    };
  }, [figure.portraitUrl]);

  useEffect(() => {
    return () => {
      portraitTex?.dispose();
    };
  }, [portraitTex]);

  // Crisp 3D nameplate texture
  const nameplateTex = useMemo(
    () =>
      createNameplateTexture(
        figure.name.ar,
        figure.name.en,
        figure.years,
        figure.palette.primary,
      ),
    [figure.name.ar, figure.name.en, figure.years, figure.palette.primary],
  );

  useEffect(() => {
    return () => {
      nameplateTex.dispose();
    };
  }, [nameplateTex]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered]);

  // Gentle living motion for hero sculptural motifs & hotspot ring
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (sculptureRef.current) {
      sculptureRef.current.rotation.y += dt * (figure.hallId === 'science' ? 0.48 : 0.22);
      if (figure.hallId === 'science') {
        sculptureRef.current.position.y = 2.05 + Math.sin(t * 1.4 + figure.position[0]) * 0.05;
      }
    }
    if (ringRef.current) {
      const targetScale = hovered || isSelected ? 1.14 : 1.0 + Math.sin(t * 2.1 + figure.position[2]) * 0.04;
      ringRef.current.scale.setScalar(THREE.MathUtils.lerp(ringRef.current.scale.x, targetScale, dt * 6));
    }
  });

  const active = hovered || isSelected;
  const accentColor = figure.palette.primary;
  const glowColor = figure.palette.glow;

  // Pedestal base material varies per hall aesthetic
  const plinthColor =
    figure.hallId === 'ancient'
      ? '#c8a878'
      : figure.hallId === 'science'
        ? '#1e2b3c'
        : '#351c16';
  const trimColor =
    figure.hallId === 'science' ? (active ? '#7dd3fc' : '#38bdf8') : active ? '#ffe299' : '#d4af5f';

  const handleClick = (e: { stopPropagation: () => void; delta?: number }) => {
    if ((e.delta ?? 0) > 8) return;
    e.stopPropagation();
    onSelect(figure);
  };

  return (
    <group
      name={`exhibit-${figure.id}`}
      position={figure.position}
      rotation={[0, figure.rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      {/* Contact shadow under pedestal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial map={contactShadowMap} transparent depthWrite={false} opacity={0.5} />
      </mesh>

      {/* Interactive glowing floor hotspot ring in front of pedestal */}
      <group position={[0, 0.03, 2.05]}>
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.48, 0.62, 32]} />
          <meshBasicMaterial
            color={active ? glowColor : accentColor}
            transparent
            opacity={active ? 0.92 : 0.48}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
          <circleGeometry args={[0.42, 24]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={active ? 0.28 : 0.1}
          />
        </mesh>
      </group>

      {/* ==================== HALL-NATIVE PEDESTAL (multi-part) ==================== */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.05, 0.24, 1.55]} />
        <meshStandardMaterial color={plinthColor} roughness={figure.hallId === 'science' ? 0.25 : 0.62} metalness={figure.hallId === 'science' ? 0.45 : 0.08} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[2.12, 0.05, 1.62]} />
        <meshStandardMaterial
          color={trimColor}
          metalness={0.82}
          roughness={0.22}
          emissive={active ? accentColor : '#000000'}
          emissiveIntensity={active ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.68, 0.82, 1.18]} />
        <meshStandardMaterial color={plinthColor} roughness={figure.hallId === 'science' ? 0.22 : 0.52} metalness={figure.hallId === 'science' ? 0.5 : 0.1} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[1.82, 0.08, 1.3]} />
        <meshStandardMaterial
          color={trimColor}
          metalness={0.85}
          roughness={0.2}
          emissive={active ? accentColor : '#000000'}
          emissiveIntensity={active ? 0.5 : 0}
        />
      </mesh>

      {/* Subtle glass vitrine highlight in Science Hall */}
      {figure.hallId === 'science' && !portraitTex && (
        <mesh position={[0, 2.08, 0]}>
          <boxGeometry args={[1.55, 1.82, 1.05]} />
          <meshPhysicalMaterial
            color="#a5d8ff"
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* ==================== HERO DISPLAY: PORTRAIT FRAME OR 3D SCULPTURE ==================== */}
      {portraitTex ? (
        <group position={[0, 2.28, -0.05]}>
          {/* Solid dark backing slab */}
          <mesh position={[0, 0, -0.08]} castShadow>
            <boxGeometry args={[1.92, 2.38, 0.12]} />
            <meshStandardMaterial color="#181512" roughness={0.5} metalness={0.2} />
          </mesh>
          {/* Ornate Outer Metallic / Holographic Frame Bars */}
          <mesh position={[0, 1.2, 0.01]}>
            <boxGeometry args={[2.06, 0.12, 0.18]} />
            <meshStandardMaterial
              color={trimColor}
              metalness={0.88}
              roughness={0.2}
              emissive={figure.hallId === 'science' ? accentColor : active ? accentColor : '#000000'}
              emissiveIntensity={figure.hallId === 'science' ? 0.45 : active ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, -1.2, 0.01]}>
            <boxGeometry args={[2.06, 0.12, 0.18]} />
            <meshStandardMaterial
              color={trimColor}
              metalness={0.88}
              roughness={0.2}
              emissive={figure.hallId === 'science' ? accentColor : active ? accentColor : '#000000'}
              emissiveIntensity={figure.hallId === 'science' ? 0.45 : active ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[-0.97, 0, 0.01]}>
            <boxGeometry args={[0.12, 2.48, 0.18]} />
            <meshStandardMaterial
              color={trimColor}
              metalness={0.88}
              roughness={0.2}
              emissive={figure.hallId === 'science' ? accentColor : active ? accentColor : '#000000'}
              emissiveIntensity={figure.hallId === 'science' ? 0.45 : active ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0.97, 0, 0.01]}>
            <boxGeometry args={[0.12, 2.48, 0.18]} />
            <meshStandardMaterial
              color={trimColor}
              metalness={0.88}
              roughness={0.2}
              emissive={figure.hallId === 'science' ? accentColor : active ? accentColor : '#000000'}
              emissiveIntensity={figure.hallId === 'science' ? 0.45 : active ? 0.4 : 0}
            />
          </mesh>
          {/* Museum Portrait Canvas */}
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[1.76, 2.24]} />
            <meshStandardMaterial
              map={portraitTex}
              roughness={0.42}
              metalness={0.04}
              emissive="#ffffff"
              emissiveMap={portraitTex}
              emissiveIntensity={active ? 0.28 : 0.14}
            />
          </mesh>
        </group>
      ) : (
        /* Bespoke multi-part 3D sculptural monuments for figures without raster portraits */
        <group>
          {/* Ornamental back stele / frame behind sculpture */}
          <mesh position={[0, 2.22, -0.52]} castShadow>
            <boxGeometry args={[1.82, 2.2, 0.14]} />
            <meshStandardMaterial
              color={figure.palette.secondary}
              roughness={0.45}
              metalness={0.25}
            />
          </mesh>
          <mesh position={[0, 3.35, -0.49]}>
            <boxGeometry args={[1.94, 0.1, 0.18]} />
            <meshStandardMaterial
              color={trimColor}
              metalness={0.85}
              roughness={0.22}
              emissive={active ? accentColor : '#000000'}
              emissiveIntensity={active ? 0.45 : 0}
            />
          </mesh>

          <group ref={sculptureRef} position={[0, 2.05, 0.04]}>
            <SculptureMotif style={figure.sculptureStyle} accent={accentColor} secondary={figure.palette.secondary} active={active} />
          </group>
        </group>
      )}

      {/* Floating 3D Nameplate mounted cleanly on the front face of the pedestal */}
      <mesh position={[0, 0.72, 0.63]}>
        <planeGeometry args={[1.56, 0.46]} />
        <meshBasicMaterial map={nameplateTex} transparent />
      </mesh>

      {/* Top accent indicator light bar on active/hovered exhibit */}
      <mesh position={[0, 3.68, -0.05]}>
        <boxGeometry args={[0.92, 0.055, 0.08]} />
        <meshBasicMaterial color={active ? glowColor : accentColor} />
      </mesh>
    </group>
  );
}

/**
 * Multi-part (5–9 part) procedural 3D hero sculptures representing each figure's legacy.
 */
function SculptureMotif({
  style,
  accent,
  secondary,
  active,
}: {
  style: HistoricalFigure['sculptureStyle'];
  accent: string;
  secondary: string;
  active: boolean;
}) {
  const emissiveIntensity = active ? 0.4 : 0.12;

  switch (style) {
    case 'step-pyramid':
      // Imhotep: 6-tier Saqqara Step Pyramid with gold capstone
      return (
        <group position={[0, -0.68, 0]}>
          {[0, 1, 2, 3, 4, 5].map((tier) => {
            const w = 1.24 - tier * 0.18;
            return (
              <mesh key={tier} position={[0, tier * 0.22 + 0.11, 0]} castShadow>
                <boxGeometry args={[w, 0.2, w]} />
                <meshStandardMaterial
                  color={tier === 5 ? accent : '#c8a675'}
                  roughness={tier === 5 ? 0.22 : 0.76}
                  metalness={tier === 5 ? 0.85 : 0.05}
                />
              </mesh>
            );
          })}
          <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.16, 0.34, 4]} />
            <meshStandardMaterial color={accent} metalness={0.9} roughness={0.18} emissive={accent} emissiveIntensity={emissiveIntensity} />
          </mesh>
        </group>
      );

    case 'solar-disc':
      // Akhenaten: Radiant Aten solar disc with diagonal golden beams
      return (
        <group position={[0, 0.08, 0]}>
          <mesh>
            <sphereGeometry args={[0.42, 24, 24]} />
            <meshStandardMaterial color={accent} metalness={0.85} roughness={0.16} emissive={accent} emissiveIntensity={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.64, 0.035, 10, 32]} />
            <meshStandardMaterial color="#ffd670" metalness={0.9} roughness={0.2} />
          </mesh>
          {[-0.65, -0.32, 0, 0.32, 0.65].map((ang, idx) => (
            <mesh key={idx} position={[Math.sin(ang) * 0.56, -0.38 - Math.cos(ang) * 0.15, 0]} rotation={[0, 0, ang * 0.8]}>
              <cylinderGeometry args={[0.022, 0.04, 0.86, 8]} />
              <meshStandardMaterial color="#f5bd54" metalness={0.82} roughness={0.25} emissive="#e29e3b" emissiveIntensity={0.25} />
            </mesh>
          ))}
        </group>
      );

    case 'atomic-orbit':
      // Sameera Moussa: Luminous peaceful nuclear orbital sculpture
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial color="#e0f2fe" metalness={0.3} roughness={0.2} emissive={accent} emissiveIntensity={0.65} />
          </mesh>
          {[
            [0.5, 0.1, 0],
            [-0.5, 0.3, 0.9],
            [0.2, -0.6, 1.8],
          ].map((rot, idx) => (
            <group key={idx} rotation={rot as [number, number, number]}>
              <mesh>
                <torusGeometry args={[0.62, 0.024, 10, 40]} />
                <meshStandardMaterial color={accent} metalness={0.7} roughness={0.2} emissive={accent} emissiveIntensity={0.5} />
              </mesh>
              <mesh position={[0.62, 0, 0]}>
                <sphereGeometry args={[0.075, 12, 12]} />
                <meshBasicMaterial color="#e0f7ff" />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'wave-cone':
      // Ali Moustafa Mosharafa: Relativistic light-cone & quantum energy rings
      return (
        <group>
          <mesh position={[0, 0.36, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.52, 0.72, 24, 1, true]} />
            <meshStandardMaterial color={accent} side={THREE.DoubleSide} transparent opacity={0.55} metalness={0.5} roughness={0.2} emissive={accent} emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <coneGeometry args={[0.52, 0.72, 24, 1, true]} />
            <meshStandardMaterial color={accent} side={THREE.DoubleSide} transparent opacity={0.55} metalness={0.5} roughness={0.2} emissive={accent} emissiveIntensity={0.4} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62, 0.028, 10, 32]} />
            <meshStandardMaterial color="#bae6fd" metalness={0.85} roughness={0.18} emissive={accent} emissiveIntensity={0.45} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      );

    case 'sculpted-monolith':
      // Mahmoud Mokhtar: Bronze & granite modernist twin-form inspired by Nahdet Misr
      return (
        <group position={[0, -0.58, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[1.18, 0.28, 0.68]} />
            <meshStandardMaterial color="#3b2f26" roughness={0.62} metalness={0.15} />
          </mesh>
          {/* Abstract rising stylized figure & sphinx-like silhouette */}
          <mesh position={[-0.22, 0.68, 0]} castShadow>
            <boxGeometry args={[0.42, 0.88, 0.42]} />
            <meshStandardMaterial color={accent} metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[-0.22, 1.24, 0]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color={accent} metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0.28, 0.5, 0]} rotation={[0, 0, -0.22]} castShadow>
            <boxGeometry args={[0.48, 0.44, 0.36]} />
            <meshStandardMaterial color={secondary} metalness={0.3} roughness={0.55} />
          </mesh>
          <mesh position={[0.38, 0.84, 0]}>
            <coneGeometry args={[0.18, 0.38, 4]} />
            <meshStandardMaterial color={accent} metalness={0.82} roughness={0.26} />
          </mesh>
        </group>
      );

    case 'beacon-book':
    default:
      // Taha Hussein: Open illuminated book of enlightenment on brass stand
      return (
        <group position={[0, -0.1, 0]}>
          <mesh position={[0, -0.46, 0]}>
            <cylinderGeometry args={[0.28, 0.38, 0.18, 16]} />
            <meshStandardMaterial color={accent} metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 0.48, 12]} />
            <meshStandardMaterial color={accent} metalness={0.85} roughness={0.24} />
          </mesh>
          {/* Left & Right open pages */}
          <mesh position={[-0.3, 0.18, 0]} rotation={[0.35, 0, 0.32]} castShadow>
            <boxGeometry args={[0.58, 0.06, 0.72]} />
            <meshStandardMaterial color="#f8f2e4" roughness={0.78} metalness={0.02} />
          </mesh>
          <mesh position={[0.3, 0.18, 0]} rotation={[0.35, 0, -0.32]} castShadow>
            <boxGeometry args={[0.58, 0.06, 0.72]} />
            <meshStandardMaterial color="#f8f2e4" roughness={0.78} metalness={0.02} />
          </mesh>
          {/* Spine & glowing beacon light above */}
          <mesh position={[0, 0.08, 0]} rotation={[0.35, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.74, 12]} />
            <meshStandardMaterial color={accent} metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.85} roughness={0.15} />
          </mesh>
        </group>
      );
  }
}
