import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AsteroidProps {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size: number;
  speed: number;
  rotationSpeed: number;
}

const Asteroid = ({ id, position, rotation, size, speed, rotationSpeed }: AsteroidProps) => {
  const asteroidRef = useRef<THREE.Mesh>(null);
  
  // Set initial position and rotation
  useEffect(() => {
    if (asteroidRef.current) {
      asteroidRef.current.position.set(position[0], position[1], position[2]);
      asteroidRef.current.rotation.set(rotation[0], rotation[1], rotation[2]);
    }
  }, [position, rotation]);

  // Create a unique but deterministic asteroid shape
  const generateAsteroidGeometry = () => {
    // Use the asteroid ID to seed the randomness
    const idSum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const createRng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const rng = createRng(idSum);

    // Start with an icosahedron as the base shape
    const geometry = new THREE.IcosahedronGeometry(size / 2, 1);
    const vertices = geometry.attributes.position;

    // Distort the vertices to create a more irregular asteroid shape
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i);
      const y = vertices.getY(i);
      const z = vertices.getZ(i);
      
      // Calculate distance from center
      const distance = Math.sqrt(x * x + y * y + z * z);
      
      // Distortion factor varies based on the asteroid ID
      const distortion = 0.2 + rng() * 0.3;
      
      // Apply distortion to vertex
      vertices.setX(i, x * (1 + distortion * rng()));
      vertices.setY(i, y * (1 + distortion * rng()));
      vertices.setZ(i, z * (1 + distortion * rng()));
    }

    // Update the geometry to reflect the changes
    geometry.computeVertexNormals();
    return geometry;
  };

  // Generate color based on asteroid size (larger = darker)
  const getAsteroidColor = () => {
    const baseValue = 0.3 + (1 - size / 3) * 0.4; // Larger asteroids are darker
    return new THREE.Color(baseValue, baseValue * 0.9, baseValue * 0.8);
  };

  return (
    <mesh ref={asteroidRef}>
      <primitive object={generateAsteroidGeometry()} attach="geometry" />
      <meshStandardMaterial
        color={getAsteroidColor()}
        roughness={0.9}
        metalness={0.2}
        flatShading={true}
      />
    </mesh>
  );
};

export default Asteroid;
