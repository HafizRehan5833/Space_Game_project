import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface LaserProps {
  position: [number, number, number];
  direction: { x: number; y: number };
}

const Laser = ({ position, direction }: LaserProps) => {
  const laserRef = useRef<THREE.Mesh>(null);
  
  // Set initial position
  useEffect(() => {
    if (laserRef.current) {
      laserRef.current.position.set(position[0], position[1], position[2]);
      
      // Point the laser in the direction of travel
      if (direction.x !== 0 || direction.y !== 0) {
        laserRef.current.rotation.z = Math.atan2(direction.y, direction.x);
      }
    }
  }, [position, direction]);
  
  // Animate the laser beam
  useFrame((_, delta) => {
    if (laserRef.current) {
      // Pulse effect
      const time = performance.now() * 0.004;
      const scale = 0.9 + Math.sin(time) * 0.1;
      laserRef.current.scale.y = scale;
    }
  });
  
  return (
    <mesh ref={laserRef}>
      {/* Laser beam */}
      <cylinderGeometry args={[0.05, 0.05, 0.5, 8]} />
      <meshBasicMaterial color="#ff0080" transparent opacity={0.8} />
      
      {/* Glow effect */}
      <pointLight color="#ff0080" intensity={1} distance={2} />
    </mesh>
  );
};

export default Laser;
