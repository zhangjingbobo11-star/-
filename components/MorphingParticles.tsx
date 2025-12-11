import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { 
  generateSpherePoints, 
  generateTorusPoints, 
  generateIcosahedronPoints,
  generateChristmasTreePoints,
  generateColors,
  generateTreeColors
} from '../utils/geometryGenerators';

interface MorphingParticlesProps {
  shapeIndex: number; // 0, 1, 2 for geometric
  isTreeMode: boolean;
}

const PARTICLE_COUNT = 20000;
const RADIUS = 2;

const MorphingParticles: React.FC<MorphingParticlesProps> = ({ shapeIndex, isTreeMode }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Initialize Geometries
  const { 
    spherePositions, 
    torusPositions, 
    icosaPositions, 
    treePositions,
    baseColors,
    treeColors 
  } = useMemo(() => {
    return {
      spherePositions: generateSpherePoints(PARTICLE_COUNT, RADIUS),
      torusPositions: generateTorusPoints(PARTICLE_COUNT, RADIUS * 1.5, RADIUS * 0.5),
      icosaPositions: generateIcosahedronPoints(PARTICLE_COUNT, RADIUS * 1.8),
      treePositions: generateChristmasTreePoints(PARTICLE_COUNT, RADIUS * 2.5, RADIUS * 1.2),
      baseColors: generateColors(PARTICLE_COUNT),
      treeColors: generateTreeColors(PARTICLE_COUNT)
    };
  }, []);

  const targets = useMemo(() => [
    spherePositions,
    torusPositions,
    icosaPositions,
    treePositions // Index 3
  ], [spherePositions, torusPositions, icosaPositions, treePositions]);

  // Initial Buffers
  const currentPositions = useMemo(() => new Float32Array(spherePositions), [spherePositions]);
  const currentColors = useMemo(() => new Float32Array(baseColors), [baseColors]);

  useFrame(() => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;

    // Determine target based on mode
    const targetIdx = isTreeMode ? 3 : shapeIndex;
    const targetPos = targets[targetIdx];
    const targetCol = isTreeMode ? treeColors : baseColors;

    // LERP Logic
    const lerpFactor = 0.08; // Slightly faster for responsiveness
    
    let needsUpdate = false;
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      // Position Lerp
      const dist = targetPos[i] - positions[i];
      if (Math.abs(dist) > 0.001) {
        positions[i] += dist * lerpFactor;
        needsUpdate = true;
      }

      // Color Lerp
      const colDist = targetCol[i] - colors[i];
      if (Math.abs(colDist) > 0.001) {
        colors[i] += colDist * (lerpFactor * 0.5); // Colors morph slightly slower
      }
    }

    if (needsUpdate) {
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={currentPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={currentColors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default MorphingParticles;