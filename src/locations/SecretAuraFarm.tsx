import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';

export interface SecretAuraFarmProps {
  reversed?: boolean;
  alertLights?: boolean;
}

const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  segments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.08,
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.36, args[1] * 0.36, args[2] * 0.36);
    return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
  }, [args[0], args[1], args[2], radius, segments]);
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </mesh>
  );
};

const AuraTankVat: React.FC<{position: [number, number, number]; reversed?: boolean}> = ({
  position,
  reversed = false,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1.4 + Math.sin(frame * 0.28) * 0.5;
  const col = reversed ? '#ff4d4d' : '#00f5d4';

  return (
    <group position={position}>
      {/* Steel base & top cap */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.55, 0.9, 20]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.42, 0.08, 10, 24]} />
        <NoiseMaterial kind="metal" color="#64748b" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, 4.9, 0]} castShadow>
        <cylinderGeometry args={[1.45, 1.45, 0.7, 20]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 4.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.07, 10, 24]} />
        <NoiseMaterial kind="metal" color="#64748b" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Vertical containment struts */}
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang) => (
        <mesh
          key={ang}
          position={[Math.cos(ang) * 1.32, 2.75, Math.sin(ang) * 1.32]}
          castShadow
        >
          <cylinderGeometry args={[0.07, 0.07, 3.8, 10]} />
          <NoiseMaterial kind="metal" color="#475569" metalness={0.78} roughness={0.3} />
        </mesh>
      ))}
      {/* Glowing aura liquid core */}
      <mesh position={[0, 2.7, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 3.7, 20]} />
        <meshStandardMaterial
          color={col}
          emissive={col}
          emissiveIntensity={pulse}
          roughness={0.18}
        />
      </mesh>
      {/* Steel pipe connecting upward */}
      <mesh position={[0, 6.8, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 3.2, 14]} />
        <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
};

const EquipmentCrate: React.FC<{position: [number, number, number]; rotY?: number}> = ({
  position,
  rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <RBox args={[1.3, 1.05, 1.1]} radius={0.07} position={[0, 0.525, 0]}>
      <NoiseMaterial kind="metal" color="#3b4759" metalness={0.5} roughness={0.52} bumpScale={0.08} />
    </RBox>
    <RBox args={[1.36, 0.14, 1.16]} radius={0.04} position={[0, 1.02, 0]}>
      <NoiseMaterial kind="metal" color="#475569" metalness={0.62} roughness={0.42} />
    </RBox>
    <RBox args={[0.5, 0.16, 0.06]} radius={0.02} position={[0, 0.6, 0.56]}>
      <meshStandardMaterial color="#f59e0b" roughness={0.48} />
    </RBox>
  </group>
);

const ServerRack: React.FC<{
  position: [number, number, number];
  rotY?: number;
  coreColor: string;
}> = ({position, rotY = 0, coreColor}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <RBox args={[1.5, 4.4, 0.95]} radius={0.08} position={[0, 2.2, 0]}>
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.4} bumpScale={0.06} />
    </RBox>
    {[0.9, 1.6, 2.3, 3.0, 3.7].map((y, i) => (
      <group key={y} position={[0, y, 0.49]}>
        <RBox args={[1.18, 0.48, 0.06]} radius={0.02} castShadow={false}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.45} />
        </RBox>
        <RBox args={[0.24, 0.08, 0.04]} radius={0.015} position={[-0.36, 0.08, 0.04]} castShadow={false}>
          <meshStandardMaterial
            color={i % 2 === 0 ? coreColor : '#38bdf8'}
            emissive={i % 2 === 0 ? coreColor : '#0284c7'}
            emissiveIntensity={1.5}
          />
        </RBox>
      </group>
    ))}
  </group>
);

/**
 * Reusable 3D Secret Underground Aura Farm Lab (`src/locations/SecretAuraFarm.tsx`).
 * Industrial brick & steel chamber filled with glowing cyan aura-harvesting vats,
 * overhead power pipes wired to the Town Hall Aura Meter, and a giant REVERSE lever.
 */
export const SecretAuraFarm: React.FC<SecretAuraFarmProps> = ({
  reversed = false,
  alertLights = false,
}) => {
  const frame = useCurrentFrame();
  const sirenSwap = Math.floor(frame / 4) % 2 === 0;
  const coreColor = reversed ? '#ff4d4d' : '#22d3ee';
  const leverRot = reversed ? -0.9 : 0.55;

  return (
    <group>
      <color attach="background" args={['#0b1120']} />
      <fog attach="fog" args={['#0f172a', 22, 46]} />

      <ambientLight intensity={0.76} color="#dbeafe" />
      <hemisphereLight args={['#7dd3fc', '#1e293b', 0.65]} />
      <pointLight position={[0, 7.6, -4.5]} color={coreColor} intensity={48} distance={26} castShadow />
      <pointLight position={[-5.5, 6.8, 2.0]} color="#bae6fd" intensity={24} distance={20} />
      <pointLight position={[5.5, 6.8, 2.0]} color="#bae6fd" intensity={24} distance={20} />
      <directionalLight position={[4, 9, 6]} intensity={1.0} color="#f0f9ff" castShadow />

      {alertLights && (
        <>
          <pointLight position={[-6, 7.0, 4]} color="#ff2a2a" intensity={sirenSwap ? 38 : 4} distance={24} />
          <pointLight position={[6, 7.0, 4]} color="#2a7bff" intensity={!sirenSwap ? 38 : 4} distance={24} />
        </>
      )}

      {/* Concrete Lab Floor + Raised Grate Walkway + Glowing Conduit Strips */}
      <RBox args={[26, 0.4, 28]} radius={0.08} position={[0, -0.2, 0.5]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="concrete" color="#1e293b" repeat={[10, 10]} bumpScale={0.09} roughness={0.68} />
      </RBox>
      <RBox args={[3.6, 0.05, 16.5]} radius={0.02} position={[0, -0.01, 0.6]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="metal" color="#273449" repeat={[2, 8]} metalness={0.55} roughness={0.55} bumpScale={0.08} />
      </RBox>
      {[-1.5, 1.5].map((cx) => (
        <RBox key={cx} args={[0.22, 0.05, 18]} radius={0.02} position={[cx, 0.015, 0]} castShadow={false}>
          <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={1.6} />
        </RBox>
      ))}
      {/* Hazard floor bars flanking the core */}
      {[-4.2, -1.6, 1.0, 3.6].map((hz) => (
        <RBox key={hz} args={[1.1, 0.04, 0.24]} radius={0.015} position={[0, -0.005, hz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#f59e0b" roughness={0.55} />
        </RBox>
      ))}

      {/* Reinforced Brick & Steel Walls + Ceiling */}
      <RBox args={[26, 11.5, 1.2]} radius={0.1} position={[0, 5.5, -11.5]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="brick" color="#263147" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[26, 11.5, 1.2]} radius={0.1} position={[0, 5.5, 12.5]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="brick" color="#1e293b" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.1} position={[-11.8, 5.5, 0.5]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="brick" color="#243045" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.1} position={[11.8, 5.5, 0.5]} castShadow={false} receiveShadow>
        <NoiseMaterial kind="brick" color="#243045" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[25, 0.8, 25]} radius={0.1} position={[0, 11.0, 0.5]} castShadow={false} receiveShadow={false}>
        <NoiseMaterial kind="concrete" color="#111827" repeat={[6, 6]} bumpScale={0.1} roughness={0.9} />
      </RBox>

      {/* Wall Pilasters & Baseboard Kickplates */}
      {[-8, -4, 0, 4, 8].map((px) => (
        <RBox key={px} args={[0.75, 10.8, 0.55]} radius={0.07} position={[px, 5.4, -10.85]} receiveShadow>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.44} />
        </RBox>
      ))}
      <RBox args={[22.8, 0.45, 0.25]} radius={0.05} position={[0, 0.22, -10.8]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.65} roughness={0.42} />
      </RBox>

      {/* Overhead Steel Trusses + Overhead Power Conduits */}
      {[-7.5, -2.5, 2.5, 7.5].map((az) => (
        <RBox key={az} args={[22.4, 0.8, 0.9]} radius={0.08} position={[0, 10.2, az]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.68} roughness={0.38} />
        </RBox>
      ))}
      {[-6.4, 6.4].map((px) => (
        <mesh key={px} position={[px, 8.6, -2.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 16, 12]} />
          <NoiseMaterial kind="metal" color="#475569" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}

      {/* Central Aura Harvester Core + Containment Ring + Flanking Storage Vats */}
      <group position={[0, 0, -7.8]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.5, 2.8, 1.2, 22]} />
          <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.55, 0.1, 10, 32]} />
          <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 4.0, 0]}>
          <cylinderGeometry args={[1.65, 1.65, 5.8, 22]} />
          <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={1.5} roughness={0.15} />
        </mesh>
        <mesh position={[0, 7.2, 0]} castShadow>
          <cylinderGeometry args={[2.3, 2.3, 0.9, 22]} />
          <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.3} />
        </mesh>
        {/* Heavy top exhaust pipe */}
        <mesh position={[0, 9.2, 0]}>
          <cylinderGeometry args={[0.85, 0.95, 3.6, 16]} />
          <NoiseMaterial kind="metal" color="#475569" metalness={0.75} roughness={0.34} />
        </mesh>
      </group>

      <AuraTankVat position={[-6.4, 0, -6.2]} reversed={reversed} />
      <AuraTankVat position={[6.4, 0, -6.2]} reversed={reversed} />
      <AuraTankVat position={[-7.2, 0, -1.2]} reversed={reversed} />
      <AuraTankVat position={[7.2, 0, -1.2]} reversed={reversed} />

      {/* Side Server Racks & Equipment Crates for Midground Density */}
      <ServerRack position={[-10.4, 0, -4.2]} rotY={Math.PI / 2} coreColor={coreColor} />
      <ServerRack position={[10.4, 0, -4.2]} rotY={-Math.PI / 2} coreColor={coreColor} />
      <ServerRack position={[-10.4, 0, 2.0]} rotY={Math.PI / 2} coreColor={coreColor} />
      <EquipmentCrate position={[-8.8, 0, 5.2]} rotY={0.28} />
      <EquipmentCrate position={[8.6, 0, 4.6]} rotY={-0.35} />
      <EquipmentCrate position={[9.4, 0, 3.2]} rotY={0.15} />

      {/* Giant REVERSE Console & Lever at (2.8, 0, -3.2) */}
      <group position={[2.8, 0, -3.2]}>
        <RBox args={[1.8, 2.3, 1.3]} radius={0.08} position={[0, 1.15, 0]}>
          <NoiseMaterial kind="metal" color="#3b4454" metalness={0.65} roughness={0.4} />
        </RBox>
        <RBox args={[1.1, 0.65, 0.1]} radius={0.03} position={[0, 1.8, 0.68]} castShadow={false}>
          <meshStandardMaterial
            color={reversed ? '#ef4444' : '#22d3ee'}
            emissive={reversed ? '#dc2626' : '#06b6d4'}
            emissiveIntensity={2.0}
          />
        </RBox>
        <RBox args={[1.3, 0.16, 0.42]} radius={0.03} position={[0, 1.18, 0.7]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.42} />
        </RBox>
        <group position={[0, 2.3, 0.1]} rotation={[leverRot, 0, 0]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 1.1, 12]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.65, 14]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.8} />
          </mesh>
        </group>
      </group>

      {/* Left Monitoring Terminal for Visual Symmetry */}
      <group position={[-3.2, 0, -4.6]} rotation={[0, 0.35, 0]}>
        <RBox args={[1.6, 1.5, 0.9]} radius={0.07} position={[0, 0.75, 0]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.42} />
        </RBox>
        <RBox args={[1.2, 0.75, 0.08]} radius={0.03} position={[0, 1.88, -0.05]} rotation={[-0.22, 0, 0]} castShadow={false}>
          <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={1.4} />
        </RBox>
      </group>
    </group>
  );
};
