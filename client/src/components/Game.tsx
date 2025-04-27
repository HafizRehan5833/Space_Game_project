import { useEffect, useState, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useAudio } from "../lib/stores/useAudio";
import { useAsteroidGame } from "../lib/stores/useAsteroidGame";
import Spaceship from "./Spaceship";
import Starfield from "./Starfield";
import Asteroid from "./Asteroid";
import Laser from "./Laser";
import UI from "./UI";
import GameOver from "./GameOver";

const Game = () => {
  const {
    gameState,
    lives,
    score,
    lastScoreUpdate,
    asteroids,
    lasers,
    laserCooldown,
    spaceshipPosition,
    isInHyperspace,
    hyperspaceCharges,
    difficulty,
    
    startGame,
    endGame,
    updateSpaceshipPosition,
    fireLaser,
    activateHyperspace,
    updateLaserCooldown,
    increaseDifficulty,
    destroyAsteroid,
    removeLaser,
    addAsteroid,
    updateAsteroids,
    updateLasers,
    removeLife,
  } = useAsteroidGame();

  const [subscribeKeys, getKeys] = useKeyboardControls();
  const { playHit, playSuccess, toggleMute, isMuted, backgroundMusic } = useAudio();
  
  // Toggle background music when mute state changes
  useEffect(() => {
    if (backgroundMusic) {
      if (isMuted) {
        backgroundMusic.pause();
      } else {
        backgroundMusic.play().catch((error) => {
          console.log("Background music play prevented:", error);
        });
      }
    }
    
    return () => {
      if (backgroundMusic) backgroundMusic.pause();
    };
  }, [backgroundMusic, isMuted]);

  // Start game when component mounts
  useEffect(() => {
    startGame();
  }, [startGame]);

  // Timer refs for game mechanics
  const asteroidSpawnTimerRef = useRef<number | null>(null);
  const difficultyTimerRef = useRef<number | null>(null);
  
  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (asteroidSpawnTimerRef.current) clearTimeout(asteroidSpawnTimerRef.current);
      if (difficultyTimerRef.current) clearTimeout(difficultyTimerRef.current);
    };
  }, []);

  // Increase difficulty every 15 seconds
  useEffect(() => {
    if (gameState === "playing") {
      difficultyTimerRef.current = window.setTimeout(() => {
        increaseDifficulty();
      }, 15000);
    }
    
    return () => {
      if (difficultyTimerRef.current) clearTimeout(difficultyTimerRef.current);
    };
  }, [gameState, difficulty, increaseDifficulty]);

  // Spawn new asteroids based on difficulty
  useEffect(() => {
    if (gameState === "playing") {
      // Calculate spawn rate based on difficulty (faster spawns with higher difficulty)
      const spawnRate = Math.max(2000 - (difficulty * 150), 500);
      
      asteroidSpawnTimerRef.current = window.setTimeout(() => {
        addAsteroid();
      }, spawnRate);
    }
    
    return () => {
      if (asteroidSpawnTimerRef.current) clearTimeout(asteroidSpawnTimerRef.current);
    };
  }, [gameState, asteroids.length, difficulty, addAsteroid]);

  // Main game loop
  useFrame((_, delta) => {
    if (gameState !== "playing") return;
    
    // Handle spaceship movement
    const { forward, backward, leftward, rightward, shoot, hyperspace } = getKeys();
    
    if (!isInHyperspace) {
      // Calculate new position based on keyboard input
      const speed = 5;
      let xMove = 0;
      let yMove = 0;

      if (forward) yMove += speed * delta;
      if (backward) yMove -= speed * delta;
      if (leftward) xMove -= speed * delta;
      if (rightward) xMove += speed * delta;

      // Only update if there's movement
      if (xMove !== 0 || yMove !== 0) {
        updateSpaceshipPosition({
          x: spaceshipPosition.x + xMove,
          y: spaceshipPosition.y + yMove,
        });
      }

      // Handle shooting
      if (shoot && laserCooldown <= 0) {
        fireLaser();
      }

      // Handle hyperspace
      if (hyperspace && hyperspaceCharges > 0 && !isInHyperspace) {
        activateHyperspace();
      }

      // Update laser cooldown
      if (laserCooldown > 0) {
        updateLaserCooldown(laserCooldown - delta);
      }
    }

    // Update asteroids
    updateAsteroids(delta);
    
    // Update lasers
    updateLasers(delta);
    
    // Check collisions between lasers and asteroids
    checkLaserAsteroidCollisions();
    
    // Check collision between spaceship and asteroids
    if (!isInHyperspace) {
      checkSpaceshipAsteroidCollisions();
    }
  });

  const checkLaserAsteroidCollisions = () => {
    for (let l = 0; l < lasers.length; l++) {
      const laser = lasers[l];
      
      for (let a = 0; a < asteroids.length; a++) {
        const asteroid = asteroids[a];
        
        // Simple distance check for collision
        const dx = laser.position.x - asteroid.position.x;
        const dy = laser.position.y - asteroid.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // If collision detected
        if (distance < asteroid.size / 2 + 0.1) {
          removeLaser(laser.id);
          destroyAsteroid(asteroid.id);
          playSuccess();
          break; // A laser can only hit one asteroid
        }
      }
    }
  };

  const checkSpaceshipAsteroidCollisions = () => {
    const spaceshipRadius = 0.5; // Approximate collision radius for spaceship
    
    for (let a = 0; a < asteroids.length; a++) {
      const asteroid = asteroids[a];
      
      // Simple distance check for collision
      const dx = spaceshipPosition.x - asteroid.position.x;
      const dy = spaceshipPosition.y - asteroid.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // If collision detected
      if (distance < asteroid.size / 2 + spaceshipRadius) {
        playHit();
        removeLife();
        destroyAsteroid(asteroid.id);
        break; // Only process one collision at a time
      }
    }
  };

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 0, 10]} intensity={0.8} />
      
      <Starfield />
      
      {gameState === "playing" && (
        <>
          <Spaceship 
            position={[spaceshipPosition.x, spaceshipPosition.y, 0]} 
            isInHyperspace={isInHyperspace} 
          />
          
          {asteroids.map((asteroid) => (
            <Asteroid 
              key={asteroid.id}
              id={asteroid.id}
              position={[asteroid.position.x, asteroid.position.y, 0]}
              rotation={asteroid.rotation}
              size={asteroid.size}
              speed={asteroid.speed}
              rotationSpeed={asteroid.rotationSpeed}
            />
          ))}
          
          {lasers.map((laser) => (
            <Laser 
              key={laser.id}
              position={[laser.position.x, laser.position.y, 0]}
              direction={laser.direction}
            />
          ))}
        </>
      )}
      
      {gameState === "gameOver" && <GameOver score={score} />}
      
      <UI
        gameState={gameState}
        score={score}
        lives={lives}
        laserCooldown={laserCooldown}
        hyperspaceCharges={hyperspaceCharges}
        isMuted={isMuted}
        toggleMute={toggleMute}
        startGame={startGame}
      />
    </>
  );
};

export default Game;
