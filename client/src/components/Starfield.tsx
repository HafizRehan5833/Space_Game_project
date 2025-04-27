import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const Starfield = () => {
  const starsRef = useRef<THREE.Points>(null);
  const stars2Ref = useRef<THREE.Points>(null);
  
  // Create two starfields with different sizes and speeds for parallax effect
  const [starfield1, starfield2] = useMemo(() => {
    // Parameters for both starfields
    const params = [
      { count: 2000, size: 0.03, speed: 0.02, distance: 100 },
      { count: 1000, size: 0.05, speed: 0.01, distance: 70 }
    ];
    
    return params.map(({ count, size, speed, distance }) => {
      // Create positions for stars in a large sphere around camera
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      
      for (let i = 0; i < count; i++) {
        // Calculate positions in sphere coordinates for more realistic stars
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = distance * Math.cbrt(Math.random()); // Cube root for more even distribution
        
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi) - distance * 0.5; // Offset to put more stars in front
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        
        // Star color - mostly white/blue but with some variation
        const hue = 0.6 + Math.random() * 0.2; // Mostly blue
        const saturation = Math.random() * 0.3;
        const lightness = 0.7 + Math.random() * 0.3;
        
        const color = new THREE.Color().setHSL(hue, saturation, lightness);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
      
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      
      const material = new THREE.PointsMaterial({
        size,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending,
      });
      
      return { geometry, material, speed };
    });
  }, []);
  
  // Animate stars
  useFrame((_, delta) => {
    if (starsRef.current) {
      // Rotate the first starfield
      starsRef.current.rotation.z += delta * starfield1.speed;
    }
    
    if (stars2Ref.current) {
      // Rotate the second starfield at a different rate
      stars2Ref.current.rotation.z -= delta * starfield2.speed;
      stars2Ref.current.rotation.x += delta * starfield2.speed * 0.5;
    }
  });
  
  return (
    <>
      <points ref={starsRef} geometry={starfield1.geometry} material={starfield1.material} />
      <points ref={stars2Ref} geometry={starfield2.geometry} material={starfield2.material} />
    </>
  );
};

export default Starfield;
