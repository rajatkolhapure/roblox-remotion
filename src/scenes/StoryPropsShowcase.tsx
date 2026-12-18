import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CinematicCamera} from '../camera/shotSystem';
import {StoryProp} from '../components/StoryProps';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RooftopSunset, CafeteriaInterior} from '../locations';

/**
 * Showcase of all upgraded detailed StoryProps & new scenes:
 * Frame 0: Detailed Rides, Street & Action/Fantasy props
 * Frame 1: Detailed Heist, Flex, School & Prank props
 * Frame 2: RooftopSunset scene with live props
 * Frame 3: CafeteriaInterior scene with live props
 */
export const StoryPropsShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame === 2) {
    return (
      <AbsoluteFill style={{backgroundColor: '#1e2433'}}>
        <ThreeCanvas width={1920} height={1080} dpr={1} shadows={false}>
          <CinematicCamera pos={[0.8, 3.8, 6.2]} lookAt={[0, 1.8, -5.0]} fov={48} />
          <RooftopSunset mood="sunset" />
          <StoryProp type="bicycle" position={[-3.2, 0.08, -3.5]} rotation={[0, 0.45, 0]} color="red" size="big" />
          <StoryProp type="skateboard" position={[-0.6, 0.08, -2.2]} rotation={[0, 0.3, 0]} color="gold" size="big" />
          <StoryProp type="boombox" position={[2.0, 0.08, -3.0]} rotation={[0, -0.35, 0]} color="purple" size="big" />
          <StoryProp type="camera" position={[4.2, 0.08, -2.4]} rotation={[0, -0.5, 0]} color="black" size="huge" />
        </ThreeCanvas>
      </AbsoluteFill>
    );
  }

  if (frame === 3) {
    return (
      <AbsoluteFill style={{backgroundColor: '#1e2433'}}>
        <ThreeCanvas width={1920} height={1080} dpr={1} shadows={false}>
          <CinematicCamera pos={[0.6, 3.6, 6.8]} lookAt={[0, 2.2, -5.5]} fov={50} />
          <CafeteriaInterior />
          <StoryProp type="trophy_cup" position={[-2.6, 0.04, -2.8]} color="gold" size="huge" />
          <StoryProp type="megaphone" position={[0.0, 0.04, -2.2]} rotation={[0, 0.35, 0]} color="red" size="big" />
          <StoryProp type="gift_box" position={[2.4, 0.04, -2.8]} rotation={[0, -0.3, 0]} color="pink" size="big" />
          <StoryProp type="basketball" position={[4.2, 0.04, -2.0]} color="orange" size="big" />
        </ThreeCanvas>
      </AbsoluteFill>
    );
  }

  const isSlideTwo = frame === 1;

  return (
    <AbsoluteFill style={{backgroundColor: '#1e2433'}}>
      <ThreeCanvas width={1920} height={1080} dpr={1} shadows={false}>
        <CinematicCamera pos={[0, 3.6, 11.4]} lookAt={[0, 1.25, 0]} fov={42} />

        <color attach="background" args={['#1d2434']} />
        <ambientLight intensity={0.85} color="#f1f5f9" />
        <hemisphereLight args={['#fff5dc', '#1e293b', 0.65]} />
        <directionalLight position={[6, 10, 8]} intensity={1.4} color="#fff7e6" />
        <directionalLight position={[-6, 5, -4]} intensity={0.6} color="#93c5fd" />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 26]} />
          <NoiseMaterial kind="concrete" color="#333c52" repeat={[12, 8]} roughness={0.78} />
        </mesh>

        {!isSlideTwo ? (
          <group>
            <StoryProp type="bicycle" position={[-5.6, 0, -2.0]} rotation={[0, 0.25, 0]} color="red" size="normal" />
            <StoryProp type="bicycle" position={[-1.4, 0, -2.0]} rotation={[0, -0.2, 0]} color="cyan" size="big" />
            <StoryProp type="scooter" position={[2.2, 0, -2.0]} rotation={[0, -0.35, 0]} color="emerald" size="big" />
            <StoryProp type="shield" position={[5.4, 0.0, -2.0]} rotation={[0, -0.25, 0]} color="purple" size="big" />

            <StoryProp type="skateboard" position={[-5.8, 0, 1.8]} rotation={[0, 0.35, 0]} color="gold" size="big" />
            <StoryProp type="traffic_cone" position={[-3.4, 0, 1.8]} color="orange" size="normal" />
            <StoryProp type="sword" position={[-1.2, 0, 1.8]} color="silver" size="normal" />
            <StoryProp type="sword" position={[1.0, 0, 1.8]} color="gold" size="big" />
            <StoryProp type="katana" position={[3.2, 0, 1.8]} color="white" size="normal" />
            <StoryProp type="magic_staff" position={[5.6, 0, 1.8]} color="pink" size="normal" />
          </group>
        ) : (
          <group>
            <StoryProp type="treasure_chest" position={[-5.4, 0, -1.8]} rotation={[0, 0.3, 0]} color="brown" size="big" />
            <StoryProp type="treasure_chest" position={[-2.0, 0, -1.8]} rotation={[0, -0.2, 0]} color="navy" size="small" />
            <StoryProp type="briefcase" position={[0.8, 0, -1.8]} rotation={[0, 0.25, 0]} color="crimson" size="big" />
            <StoryProp type="trophy_cup" position={[3.4, 0, -1.8]} color="gold" size="huge" />
            <StoryProp type="crown" position={[5.8, 0.2, -1.8]} color="gold" size="huge" />

            <StoryProp type="boombox" position={[-5.6, 0, 2.0]} rotation={[0, 0.25, 0]} color="purple" size="big" />
            <StoryProp type="megaphone" position={[-3.0, 0, 2.0]} rotation={[0, -0.35, 0]} color="red" size="big" />
            <StoryProp type="camera" position={[-0.8, 0, 2.0]} rotation={[0, 0.2, 0]} color="black" size="huge" />
            <StoryProp type="diamond" position={[1.4, 0.2, 2.0]} color="cyan" size="big" />
            <StoryProp type="gold_key" position={[3.2, 0.0, 2.0]} color="gold" size="huge" />
            <StoryProp type="gift_box" position={[4.8, 0, 2.0]} rotation={[0, -0.3, 0]} color="pink" size="big" />
            <StoryProp type="basketball" position={[6.4, 0, 2.0]} color="orange" size="big" />
          </group>
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
