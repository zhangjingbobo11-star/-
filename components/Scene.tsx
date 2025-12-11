import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import MorphingParticles from './MorphingParticles';

interface SceneProps {
  shapeIndex: number;
  isTreeMode: boolean;
  handPosition: { x: number; y: number; detected: boolean };
}

// Rig component to control camera based on hand position
const CameraRig: React.FC<{ handPosition: { x: number; y: number; detected: boolean } }> = ({ handPosition }) => {
  useFrame((state) => {
    // If hand is detected, influence the camera
    // We blend between current position and target to make it smooth
    if (handPosition.detected) {
      const targetX = handPosition.x * 3; // Horizontal range
      const targetY = handPosition.y * 2; // Vertical range
      
      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.05);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.05);
      state.camera.lookAt(0, 0, 0);
    }
  });
  return null;
};

const Scene: React.FC<SceneProps> = ({ shapeIndex, isTreeMode, handPosition }) => {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 60 }} gl={{ antialias: true, alpha: false }}>
      <color attach="background" args={['#050505']} />
      
      <CameraRig handPosition={handPosition} />
      
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05} 
        enableZoom={true} 
        maxDistance={15}
        minDistance={2}
        // Disable rotation if hand is controlling to prevent fighting
        enabled={!handPosition.detected} 
      />

      <MorphingParticles shapeIndex={shapeIndex} isTreeMode={isTreeMode} />

      <EffectComposer>
        <Bloom 
          luminanceThreshold={0.1} 
          luminanceSmoothing={0.9} 
          intensity={1.2} 
          radius={0.6}
        />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;