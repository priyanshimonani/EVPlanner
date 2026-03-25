import { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import './Hero.css';

function ProceduralEV({ isRolling }) {
  const groupRef = useRef();
  const wheelRefs = useRef([]);

  useFrame((state, delta) => {
    if (isRolling && groupRef.current) {
      if (groupRef.current.position.z < 0) {
        groupRef.current.position.z += delta * 3; // Roll forward
        wheelRefs.current.forEach(w => w && (w.rotation.x += delta * 6));
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -8]}>
      {/* Car Body (Sleek Grand Tourer shape) */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.8, 0.6, 4]} />
        <meshStandardMaterial color="#FF5F1F" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.9, -0.2]} castShadow>
        <boxGeometry args={[1.3, 0.4, 1.8]} />
        <meshStandardMaterial color="#0D0D0D" roughness={0.1} />
      </mesh>
      {/* Front aero */}
      <mesh position={[0, 0.25, 2.1]} castShadow>
        <boxGeometry args={[1.7, 0.3, 0.4]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.8} />
      </mesh>
      {/* Wheels */}
      {[-0.9, 0.9].map((x, i) =>
        [-1.3, 1.2].map((z, j) => (
          <group key={`${i}-${j}`} position={[x, 0.25, z]}>
            <mesh ref={el => wheelRefs.current.push(el)} rotation={[0, 0, Math.PI/2]} castShadow>
              <cylinderGeometry args={[0.35, 0.35, 0.25, 32]} />
              <meshStandardMaterial color="#FF5F1F" roughness={0.7} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}

function GarageScene({ startSequence, onSequenceComplete }) {
  const doorRef = useRef();
  const cameraRef = useRef();
  const [sequenceDone, setSequenceDone] = useState(false);

  useFrame((state, delta) => {
    if (startSequence && !sequenceDone) {
      // 1. Zoom camera slightly in
      if (state.camera.position.z > 8) {
        state.camera.position.z -= delta * 3;
      }
      
      // 2. Open garage door
      if (doorRef.current && doorRef.current.position.y < 4) {
        doorRef.current.position.y += delta * 2;
      }
      
      // 3. Pan top down once door is open
      if (doorRef.current && doorRef.current.position.y >= 3) {
         // lerp camera to top down position
         state.camera.position.lerp(new THREE.Vector3(0, 10, 2), delta * 2);
         
         const targetLookAt = new THREE.Vector3(0, 0, 0);
         // Manually slerp lookAt for smooth rotation
         const currentLookAt = new THREE.Vector3(0, 1.5, -2);
         currentLookAt.lerp(targetLookAt, delta * 2);
         state.camera.lookAt(currentLookAt);
         
         if (state.camera.position.y > 8.5) {
            setSequenceDone(true);
            onSequenceComplete();
         }
      }
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 2, 14]} fov={45} />
      <ambientLight intensity={0.4} />
      <spotLight position={[0, 8, 2]} intensity={2.5} angle={0.8} penumbra={0.5} castShadow />
      <Environment preset="night" />
      
      {/* Matte Grey Concrete Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0A0A0A" roughness={0.9} />
      </mesh>

      {/* Garage Structure Container */}
      <group position={[0, 0, -2]}>
        {/* Left Wall */}
        <mesh position={[-4, 3, -4]} receiveShadow>
          <boxGeometry args={[1, 6, 12]} />
          <meshStandardMaterial color="#111111" roughness={0.8} />
        </mesh>
        {/* Right Wall */}
        <mesh position={[4, 3, -4]} receiveShadow>
          <boxGeometry args={[1, 6, 12]} />
          <meshStandardMaterial color="#111111" roughness={0.8} />
        </mesh>
        {/* Back Wall */}
        <mesh position={[0, 3, -10]} receiveShadow>
          <boxGeometry args={[9, 6, 1]} />
          <meshStandardMaterial color="#111111" roughness={0.8} />
        </mesh>
        {/* Roof */}
        <mesh position={[0, 6, -4]} receiveShadow>
          <boxGeometry args={[9, 1, 12]} />
          <meshStandardMaterial color="#111111" roughness={0.8} />
        </mesh>
        
        {/* Sliding Matte Grey Door */}
        <mesh ref={doorRef} position={[0, 1.5, 2]}>
          <boxGeometry args={[7, 3, 0.2]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.6} />
        </mesh>
      </group>

      <ProceduralEV isRolling={startSequence && doorRef.current?.position.y > 1.5} />
      <ContactShadows resolution={1024} scale={15} blur={2.5} opacity={0.6} far={10} color="#000000" />
    </>
  );
}

export default function Hero() {
  const [started, setStarted] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="hero-container">
      <div className="canvas-wrapper">
        <Canvas shadows dpr={[1, 2]}>
          <GarageScene startSequence={started} onSequenceComplete={() => navigate('/plan')} />
        </Canvas>
      </div>
      
      <AnimatePresence>
        {!started && (
          <motion.div 
            className="hero-overlay"
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            <div className="hero-content">
              <h1 className="hero-title serif">
                THE FUTURE IS ELECTRIC.<br />
                THE JOURNEY IS PLANNED.
              </h1>
              <button 
                className="btn btn-primary btn-huge" 
                onClick={() => setStarted(true)}
              >
                Plan Journey
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
