import { useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useState, useEffect } from "react";
import { FaVolumeUp, FaVolumeMute, FaPlay, FaInfo } from "react-icons/fa";

interface UIProps {
  gameState: "menu" | "playing" | "gameOver";
  score: number;
  lives: number;
  laserCooldown: number;
  hyperspaceCharges: number;
  isMuted: boolean;
  toggleMute: () => void;
  startGame: () => void;
}

const UI = ({
  gameState,
  score,
  lives,
  laserCooldown,
  hyperspaceCharges,
  isMuted,
  toggleMute,
  startGame,
}: UIProps) => {
  const { size } = useThree();
  const [showControls, setShowControls] = useState(false);
  
  // Format large numbers with commas
  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  // Calculate cooldown percentage for UI bar
  const cooldownPercent = Math.max(0, Math.min(1 - laserCooldown / 0.5, 1)) * 100;
  
  return (
    <Html fullscreen>
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        fontFamily: "'Inter', sans-serif",
        color: "#fff",
        padding: "20px",
        boxSizing: "border-box",
      }}>
        {/* Top HUD area */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}>
          {/* Score */}
          <div style={{
            fontSize: "24px",
            fontWeight: "bold",
            textShadow: "0 0 10px rgba(0, 255, 255, 0.7)",
          }}>
            SCORE: {formatNumber(score)}
          </div>
          
          {/* Sound toggle */}
          <div 
            style={{
              cursor: "pointer", 
              pointerEvents: "auto",
              background: "rgba(0, 0, 0, 0.5)",
              padding: "10px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={toggleMute}
          >
            {isMuted ? <FaVolumeMute size={20} /> : <FaVolumeUp size={20} />}
          </div>
        </div>
        
        {/* Game start menu */}
        {gameState === "menu" && (
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "auto",
          }}>
            <h1 style={{
              fontSize: "48px",
              fontWeight: "bold",
              marginBottom: "20px",
              textShadow: "0 0 20px rgba(0, 255, 255, 0.7)",
              color: "#80ffff",
            }}>
              ASTEROID BLASTER
            </h1>
            
            <div style={{
              fontSize: "20px",
              marginBottom: "30px",
              maxWidth: "500px",
              color: "#ccc",
            }}>
              Navigate through the asteroid field, destroy asteroids to score points, and avoid collisions!
            </div>
            
            <button 
              onClick={startGame}
              style={{
                background: "linear-gradient(135deg, #4080ff, #80ffff)",
                color: "#000",
                border: "none",
                padding: "15px 40px",
                fontSize: "24px",
                fontWeight: "bold",
                borderRadius: "8px",
                cursor: "pointer",
                marginBottom: "30px",
                boxShadow: "0 0 20px rgba(0, 255, 255, 0.5)",
              }}
            >
              <FaPlay style={{ marginRight: "10px" }} />
              START GAME
            </button>
            
            <div 
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "16px",
                color: "#80ffff",
                cursor: "pointer",
              }}
              onClick={() => setShowControls(!showControls)}
            >
              <FaInfo style={{ marginRight: "5px" }} />
              {showControls ? "Hide Controls" : "Show Controls"}
            </div>
            
            {showControls && (
              <div style={{
                marginTop: "20px",
                background: "rgba(0, 0, 0, 0.7)",
                padding: "20px",
                borderRadius: "8px",
                textAlign: "left",
              }}>
                <p style={{ marginBottom: "8px" }}><b>WASD</b> or <b>Arrow Keys</b>: Movement</p>
                <p style={{ marginBottom: "8px" }}><b>Spacebar</b>: Fire Lasers</p>
                <p style={{ marginBottom: "8px" }}><b>H</b> or <b>Shift</b>: Hyperspace Jump (Limited Uses)</p>
                <p style={{ fontStyle: "italic", marginTop: "15px", color: "#aaa", fontSize: "14px" }}>
                  Warning: Hyperspace jumps are risky! Small chance of reappearing near asteroids.
                </p>
              </div>
            )}
          </div>
        )}
        
        {/* Bottom HUD (lives, cooldown, hyperspace) */}
        {gameState === "playing" && (
          <div style={{
            position: "absolute",
            bottom: "20px",
            left: "20px",
            right: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
            {/* Lives */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ marginRight: "10px", fontSize: "18px" }}>LIVES:</div>
              <div style={{ display: "flex" }}>
                {Array.from({ length: lives }).map((_, i) => (
                  <div 
                    key={i}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      background: "#ff4080",
                      marginRight: "5px",
                      boxShadow: "0 0 10px rgba(255, 64, 128, 0.7)",
                    }}
                  />
                ))}
              </div>
            </div>
            
            {/* Middle section - Laser cooldown */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: "10px",
            }}>
              <div style={{ fontSize: "14px", marginBottom: "5px" }}>LASER</div>
              <div style={{
                width: "150px",
                height: "10px",
                background: "rgba(255, 255, 255, 0.2)",
                borderRadius: "5px",
                overflow: "hidden",
              }}>
                <div style={{
                  width: `${cooldownPercent}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #ff0080, #ff80ff)",
                  borderRadius: "5px",
                  transition: "width 0.1s",
                }} />
              </div>
            </div>
            
            {/* Hyperspace charges */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ marginRight: "10px", fontSize: "18px" }}>HYPERSPACE:</div>
              <div style={{ display: "flex" }}>
                {Array.from({ length: hyperspaceCharges }).map((_, i) => (
                  <div 
                    key={i}
                    style={{
                      width: "15px",
                      height: "15px",
                      background: "#4080ff",
                      marginRight: "5px",
                      border: "2px solid #80ffff",
                      boxShadow: "0 0 10px rgba(0, 255, 255, 0.7)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Html>
  );
};

export default UI;
