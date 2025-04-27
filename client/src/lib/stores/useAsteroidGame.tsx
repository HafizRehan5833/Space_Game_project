import { create } from 'zustand';
import * as THREE from 'three';

// Types
type GameState = 'menu' | 'playing' | 'gameOver';

interface Position {
  x: number;
  y: number;
}

interface Asteroid {
  id: string;
  position: Position;
  rotation: [number, number, number];
  size: number;
  speed: number;
  direction: Position;
  rotationSpeed: number;
}

interface Laser {
  id: string;
  position: Position;
  direction: Position;
  speed: number;
  timeAlive: number;
}

interface AsteroidGameState {
  gameState: GameState;
  score: number;
  lastScoreUpdate: number;
  lives: number;
  laserCooldown: number;
  hyperspaceCharges: number;
  isInHyperspace: boolean;
  hyperspaceTimer: number;
  spaceshipPosition: Position;
  asteroids: Asteroid[];
  lasers: Laser[];
  difficulty: number;
  
  // Actions
  startGame: () => void;
  restart: () => void;
  endGame: () => void;
  updateSpaceshipPosition: (position: Position) => void;
  fireLaser: () => void;
  updateLaserCooldown: (cooldown: number) => void;
  activateHyperspace: () => void;
  destroyAsteroid: (id: string) => void;
  addAsteroid: () => void;
  updateAsteroids: (delta: number) => void;
  updateLasers: (delta: number) => void;
  removeLaser: (id: string) => void;
  removeLife: () => void;
  increaseDifficulty: () => void;
}

export const useAsteroidGame = create<AsteroidGameState>((set, get) => ({
  gameState: 'menu',
  score: 0,
  lastScoreUpdate: 0,
  lives: 3,
  laserCooldown: 0,
  hyperspaceCharges: 3,
  isInHyperspace: false,
  hyperspaceTimer: 0,
  spaceshipPosition: { x: 0, y: 0 },
  asteroids: [],
  lasers: [],
  difficulty: 1,
  
  startGame: () => {
    set({
      gameState: 'playing',
      score: 0,
      lastScoreUpdate: 0,
      lives: 3,
      laserCooldown: 0,
      hyperspaceCharges: 3,
      isInHyperspace: false,
      hyperspaceTimer: 0,
      spaceshipPosition: { x: 0, y: 0 },
      asteroids: [],
      lasers: [],
      difficulty: 1,
    });
    
    // Initially spawn some asteroids
    const initialAsteroids = [];
    
    for (let i = 0; i < 5; i++) {
      initialAsteroids.push(createRandomAsteroid());
    }
    
    set({ asteroids: initialAsteroids });
  },
  
  restart: () => {
    get().startGame();
  },
  
  endGame: () => {
    set({ gameState: 'gameOver' });
  },
  
  updateSpaceshipPosition: (position: Position) => {
    // Constrain position to keep spaceship on screen
    const boundX = 12;
    const boundY = 8;
    
    const clampedX = Math.max(-boundX, Math.min(boundX, position.x));
    const clampedY = Math.max(-boundY, Math.min(boundY, position.y));
    
    set({ spaceshipPosition: { x: clampedX, y: clampedY } });
  },
  
  fireLaser: () => {
    const { spaceshipPosition, lasers } = get();
    
    // Create a new laser
    const newLaser: Laser = {
      id: `laser-${Date.now()}-${Math.random()}`,
      position: { ...spaceshipPosition },
      direction: { x: 0, y: 1 }, // Default direction is forward (up)
      speed: 15,
      timeAlive: 0,
    };
    
    set({
      lasers: [...lasers, newLaser],
      laserCooldown: 0.5, // Half a second cooldown
    });
  },
  
  updateLaserCooldown: (cooldown: number) => {
    set({ laserCooldown: cooldown });
  },
  
  activateHyperspace: () => {
    const { hyperspaceCharges } = get();
    
    if (hyperspaceCharges <= 0) return;
    
    set({ 
      isInHyperspace: true,
      hyperspaceTimer: 1, // 1 second in hyperspace
      hyperspaceCharges: hyperspaceCharges - 1,
    });
    
    // After a delay, teleport the spaceship to a random position
    setTimeout(() => {
      const { gameState } = get();
      
      // Only proceed if still playing
      if (gameState !== 'playing') return;
      
      // Calculate random position on screen
      const x = (Math.random() * 24) - 12; // -12 to 12
      const y = (Math.random() * 16) - 8;  // -8 to 8
      
      // Small chance (5%) of teleporting near an asteroid
      const isUnlucky = Math.random() < 0.05;
      
      if (isUnlucky) {
        // Find a random asteroid to teleport near
        const { asteroids } = get();
        if (asteroids.length > 0) {
          const randomIndex = Math.floor(Math.random() * asteroids.length);
          const targetAsteroid = asteroids[randomIndex];
          
          // Get position near asteroid
          const direction = Math.random() * Math.PI * 2;
          const distance = targetAsteroid.size + 1; // Just outside the asteroid
          
          const newX = targetAsteroid.position.x + Math.cos(direction) * distance;
          const newY = targetAsteroid.position.y + Math.sin(direction) * distance;
          
          set({
            spaceshipPosition: { x: newX, y: newY },
            isInHyperspace: false,
          });
        } else {
          // No asteroids, normal teleport
          set({
            spaceshipPosition: { x, y },
            isInHyperspace: false,
          });
        }
      } else {
        // Normal teleport
        set({
          spaceshipPosition: { x, y },
          isInHyperspace: false,
        });
      }
    }, 1000);
  },
  
  destroyAsteroid: (id: string) => {
    const { asteroids, score, difficulty } = get();
    const asteroid = asteroids.find(a => a.id === id);
    
    if (!asteroid) return;
    
    // Calculate score based on asteroid size (smaller = higher points)
    const sizeScore = Math.round((3 / asteroid.size) * 100) * difficulty;
    const newScore = score + sizeScore;
    
    // Create smaller fragments if the asteroid is large enough
    const fragments = [];
    
    if (asteroid.size > 1) {
      // Create 2 smaller fragments
      for (let i = 0; i < 2; i++) {
        fragments.push({
          id: `asteroid-${Date.now()}-${Math.random()}`,
          position: { ...asteroid.position },
          rotation: [
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
          ] as [number, number, number],
          size: asteroid.size * 0.5, // Half the size
          speed: asteroid.speed * 1.2, // Slightly faster
          direction: getRandomDirection(),
          rotationSpeed: (Math.random() - 0.5) * 2 * asteroid.rotationSpeed,
        });
      }
    }
    
    // Remove the destroyed asteroid and add fragments
    set({
      asteroids: [...asteroids.filter(a => a.id !== id), ...fragments],
      score: newScore,
      lastScoreUpdate: sizeScore,
    });
    
    // Reset score update timer
    setTimeout(() => {
      set({ lastScoreUpdate: 0 });
    }, 1000);
  },
  
  addAsteroid: () => {
    const { asteroids, difficulty } = get();
    const newAsteroid = createRandomAsteroid(difficulty);
    
    set({ asteroids: [...asteroids, newAsteroid] });
  },
  
  updateAsteroids: (delta: number) => {
    const { asteroids, gameState } = get();
    
    if (gameState !== 'playing') return;
    
    const updatedAsteroids = asteroids.map(asteroid => {
      // Update position based on direction and speed
      const newX = asteroid.position.x + asteroid.direction.x * asteroid.speed * delta;
      const newY = asteroid.position.y + asteroid.direction.y * asteroid.speed * delta;
      
      // Update rotation
      const newRotation: [number, number, number] = [
        asteroid.rotation[0] + asteroid.rotationSpeed * delta,
        asteroid.rotation[1] + asteroid.rotationSpeed * 0.7 * delta,
        asteroid.rotation[2] + asteroid.rotationSpeed * 0.5 * delta,
      ];
      
      // Screen wrapping
      const screenBoundsX = 14; // Slightly larger than view bounds
      const screenBoundsY = 10; // Slightly larger than view bounds
      
      let wrappedX = newX;
      let wrappedY = newY;
      
      if (newX > screenBoundsX) wrappedX = -screenBoundsX;
      else if (newX < -screenBoundsX) wrappedX = screenBoundsX;
      
      if (newY > screenBoundsY) wrappedY = -screenBoundsY;
      else if (newY < -screenBoundsY) wrappedY = screenBoundsY;
      
      return {
        ...asteroid,
        position: { x: wrappedX, y: wrappedY },
        rotation: newRotation,
      };
    });
    
    set({ asteroids: updatedAsteroids });
    
    // Update hyperspace timer if active
    if (get().isInHyperspace) {
      const newTimer = get().hyperspaceTimer - delta;
      set({ hyperspaceTimer: newTimer });
    }
  },
  
  updateLasers: (delta: number) => {
    const { lasers, gameState } = get();
    
    if (gameState !== 'playing') return;
    
    const updatedLasers = lasers
      .map(laser => {
        // Update position based on direction and speed
        const newX = laser.position.x + laser.direction.x * laser.speed * delta;
        const newY = laser.position.y + laser.direction.y * laser.speed * delta;
        
        return {
          ...laser,
          position: { x: newX, y: newY },
          timeAlive: laser.timeAlive + delta,
        };
      })
      // Remove lasers that have been alive too long (2 seconds)
      // or that are out of bounds
      .filter(laser => {
        const screenBoundsX = 15;
        const screenBoundsY = 12;
        
        return (
          laser.timeAlive < 2 &&
          laser.position.x > -screenBoundsX &&
          laser.position.x < screenBoundsX &&
          laser.position.y > -screenBoundsY &&
          laser.position.y < screenBoundsY
        );
      });
    
    set({ lasers: updatedLasers });
  },
  
  removeLaser: (id: string) => {
    set(state => ({
      lasers: state.lasers.filter(laser => laser.id !== id)
    }));
  },
  
  removeLife: () => {
    const { lives, gameState } = get();
    
    // Don't process if game is already over
    if (gameState !== 'playing') return;
    
    const newLives = lives - 1;
    
    if (newLives <= 0) {
      // Game over
      set({ lives: 0, gameState: 'gameOver' });
    } else {
      set({ lives: newLives });
      
      // Temporary invincibility period
      set({ isInHyperspace: true });
      
      setTimeout(() => {
        set({ isInHyperspace: false });
      }, 2000);
    }
  },
  
  increaseDifficulty: () => {
    set(state => ({ difficulty: state.difficulty + 1 }));
  },
}));

// Helper functions

function createRandomAsteroid(difficulty = 1): Asteroid {
  // Decide which edge of the screen to spawn from
  const edge = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
  
  // Size range: larger at lower difficulties, smaller at higher difficulties
  const minSize = Math.max(0.8, 2 - (difficulty * 0.1));
  const maxSize = Math.max(1.3, 3 - (difficulty * 0.1));
  const size = minSize + Math.random() * (maxSize - minSize);
  
  // Speed increases with difficulty
  const baseSpeed = 1 + (difficulty * 0.2);
  const speed = baseSpeed + (Math.random() * baseSpeed * 0.5);
  
  // Position based on chosen edge
  let x, y;
  const bounds = { x: 14, y: 10 }; // Screen bounds + buffer
  
  switch (edge) {
    case 0: // Top
      x = (Math.random() * bounds.x * 2) - bounds.x;
      y = bounds.y;
      break;
    case 1: // Right
      x = bounds.x;
      y = (Math.random() * bounds.y * 2) - bounds.y;
      break;
    case 2: // Bottom
      x = (Math.random() * bounds.x * 2) - bounds.x;
      y = -bounds.y;
      break;
    case 3: // Left
      x = -bounds.x;
      y = (Math.random() * bounds.y * 2) - bounds.y;
      break;
    default:
      x = 0;
      y = 0;
  }
  
  // Direction towards center of screen with some randomness
  const centerX = 0;
  const centerY = 0;
  
  // Vector towards center
  const dirX = centerX - x;
  const dirY = centerY - y;
  
  // Normalize and add randomness
  const length = Math.sqrt(dirX * dirX + dirY * dirY);
  const randomness = 0.5; // 0 = straight at center, 1 = completely random
  
  let direction = {
    x: (dirX / length) * (1 - randomness) + (Math.random() - 0.5) * randomness,
    y: (dirY / length) * (1 - randomness) + (Math.random() - 0.5) * randomness
  };
  
  // Normalize direction again
  const dirLength = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
  direction = {
    x: direction.x / dirLength,
    y: direction.y / dirLength
  };
  
  return {
    id: `asteroid-${Date.now()}-${Math.random()}`,
    position: { x, y },
    rotation: [
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    ],
    size,
    speed,
    direction,
    rotationSpeed: (Math.random() - 0.5) * 2,
  };
}

function getRandomDirection(): Position {
  const angle = Math.random() * Math.PI * 2;
  return {
    x: Math.cos(angle),
    y: Math.sin(angle)
  };
}
