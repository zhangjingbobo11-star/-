import * as THREE from 'three';

// Helper to get random point in sphere (surface only for cleaner shape)
export const generateSpherePoints = (count: number, radius: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  return positions;
};

// Helper to get random points on a Torus
export const generateTorusPoints = (count: number, radius: number, tube: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    
    positions[i * 3] = (radius + tube * Math.cos(v)) * Math.cos(u);
    positions[i * 3 + 1] = (radius + tube * Math.cos(v)) * Math.sin(u);
    positions[i * 3 + 2] = tube * Math.sin(v);
  }
  return positions;
};

// Helper for Icosahedron (Complex/Structured)
export const generateIcosahedronPoints = (count: number, radius: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  const geometry = new THREE.IcosahedronGeometry(radius, 16); 
  const vertices = geometry.attributes.position.array;
  const vertexCount = vertices.length / 3;

  for (let i = 0; i < count; i++) {
    const index = (i % vertexCount) * 3;
    const noise = 0.05; 
    
    positions[i * 3] = vertices[index] + (Math.random() - 0.5) * noise;
    positions[i * 3 + 1] = vertices[index + 1] + (Math.random() - 0.5) * noise;
    positions[i * 3 + 2] = vertices[index + 2] + (Math.random() - 0.5) * noise;
  }
  
  geometry.dispose();
  return positions;
};

// New: Christmas Tree (Spiral Cone)
export const generateChristmasTreePoints = (count: number, height: number, radius: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Normalized height (0 bottom, 1 top)
    const t = Math.random(); 
    // Bias density slightly towards bottom for visual weight
    const h = Math.pow(t, 0.8) * height; 
    
    // Radius decreases as we go up
    const r = radius * (1 - t);
    
    // Spiral angle
    const angle = t * 25 + Math.random() * Math.PI * 2;
    
    // Add some random scatter to fill the volume
    const spread = 0.2 + (1-t) * 0.5;
    const x = r * Math.cos(angle) + (Math.random() - 0.5) * spread;
    const z = r * Math.sin(angle) + (Math.random() - 0.5) * spread;
    const y = h - height / 2;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
};

export const generateColors = (count: number): Float32Array => {
  const colors = new Float32Array(count * 3);
  const color1 = new THREE.Color('#0066ff'); // Deep Electric Blue
  const color2 = new THREE.Color('#00ffff'); // Bright Cyan
  
  for (let i = 0; i < count; i++) {
    const mixedColor = color1.clone().lerp(color2, Math.random());
    colors[i * 3] = mixedColor.r;
    colors[i * 3 + 1] = mixedColor.g;
    colors[i * 3 + 2] = mixedColor.b;
  }
  return colors;
};

// New: Festive Colors for Tree
export const generateTreeColors = (count: number): Float32Array => {
  const colors = new Float32Array(count * 3);
  const green = new THREE.Color('#1a5c1a'); // Dark Pine
  const brightGreen = new THREE.Color('#4caf50');
  const gold = new THREE.Color('#ffd700');
  const red = new THREE.Color('#ff3333');
  
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    let c;
    if (r > 0.96) c = gold; // Ornaments (Top 4%)
    else if (r > 0.92) c = red; // Lights (Next 4%)
    else c = green.clone().lerp(brightGreen, Math.random());
    
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  return colors;
};