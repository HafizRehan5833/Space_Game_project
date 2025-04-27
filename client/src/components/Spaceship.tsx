import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";

interface SpaceshipProps {
  position: [number, number, number];
  isInHyperspace: boolean;
}

const Spaceship = ({ position, isInHyperspace }: SpaceshipProps) => {
  const shipRef = useRef<THREE.Group>(null);
  const engineGlowRef = useRef<THREE.Mesh>(null);
  const shipBodyRef = useRef<THREE.Mesh>(null);
  
  // Get keyboard controls for engine glow effect
  const forward = useKeyboardControls<{ forward: boolean }>((state) => state.forward);
  const backward = useKeyboardControls<{ backward: boolean }>((state) => state.backward);
  const leftward = useKeyboardControls<{ leftward: boolean }>((state) => state.leftward);
  const rightward = useKeyboardControls<{ rightward: boolean }>((state) => state.rightward);
  
  // Animate the engine glow based on movement
  useFrame(() => {
    if (engineGlowRef.current) {
      // Base intensity for engine glow
      let intensity = 0.6;
      
      // Increase intensity when moving forward
      if (forward) {
        intensity = 1.0;
      }
      
      // Reduce when moving backward
      if (backward) {
        intensity = 0.3;
      }
      
      // Update glow size based on intensity
      engineGlowRef.current.scale.set(1, intensity * 1.5, 1);
    }
    
    // Subtle rotation effect for left/right movement
    if (shipRef.current) {
      if (leftward) {
        shipRef.current.rotation.z = THREE.MathUtils.lerp(shipRef.current.rotation.z, 0.2, 0.1);
      } else if (rightward) {
        shipRef.current.rotation.z = THREE.MathUtils.lerp(shipRef.current.rotation.z, -0.2, 0.1);
      } else {
        shipRef.current.rotation.z = THREE.MathUtils.lerp(shipRef.current.rotation.z, 0, 0.1);
      }
    }
    
    // Hyperspace effect
    if (shipBodyRef.current) {
      if (isInHyperspace) {
        shipBodyRef.current.visible = Math.random() > 0.5;
      } else {
        shipBodyRef.current.visible = true;
      }
    }
  });
  
  // Position the ship
  useEffect(() => {
    if (shipRef.current) {
      shipRef.current.position.set(position[0], position[1], position[2]);
    }
  }, [position]);
  
  return (
    <group ref={shipRef}>
      {/* Ship body */}
      <mesh ref={shipBodyRef}>
        <group rotation={[0, 0, Math.PI]}>
          {/* Main body */}
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.4, 1, 3]} />
            <meshStandardMaterial color="#4080ff" metalness={0.8} roughness={0.2} />
          </mesh>
          
          {/* Cockpit */}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#80ffff" metalness={0.5} roughness={0.2} transparent opacity={0.8} />
          </mesh>
          
          {/* Left wing */}
          <mesh position={[-0.4, -0.2, 0]} rotation={[0, 0, 0.7]}>
            <boxGeometry args={[0.8, 0.1, 0.05]} />
            <meshStandardMaterial color="#2060ff" metalness={0.7} roughness={0.3} />
          </mesh>
          
          {/* Right wing */}
          <mesh position={[0.4, -0.2, 0]} rotation={[0, 0, -0.7]}>
            <boxGeometry args={[0.8, 0.1, 0.05]} />
            <meshStandardMaterial color="#2060ff" metalness={0.7} roughness={0.3} />
          </mesh>
          
          {/* Engine glow */}
          <mesh ref={engineGlowRef} position={[0, -0.6, 0]}>
            <coneGeometry args={[0.2, 0.6, 16]} />
            <meshBasicMaterial color="#ff4500" transparent opacity={0.8} />
          </mesh>
        </group>
      </mesh>
    </group>
  );
};

export default Spaceship;
