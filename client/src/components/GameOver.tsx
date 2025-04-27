import { useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useState, useEffect } from "react";
import { useAsteroidGame } from "../lib/stores/useAsteroidGame";
import { FaRedo } from "react-icons/fa";

interface GameOverProps {
  score: number;
}

const GameOver = ({ score }: GameOverProps) => {
  const { restart } = useAsteroidGame();
  const { size } = useThree();
  const [animation, setAnimation] = useState(false);
  
  // Format large numbers with commas
  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  // Animate entry of game over screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimation(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <Html fullscreen>
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backdropFilter: "blur(10px)",
        background: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Inter', sans-serif",
        opacity: animation ? 1 : 0,
        transition: "opacity 1s ease",
      }}>
        <div style={{
          textAlign: "center",
          padding: "40px",
          background: "linear-gradient(135deg, rgba(0, 0, 0, 0.8), rgba(20, 20, 40, 0.8))",
          borderRadius: "20px",
          border: "2px solid rgba(128, 255, 255, 0.3)",
          boxShadow: "0 0 40px rgba(0, 255, 255, 0.3)",
          maxWidth: "500px",
          transform: animation ? "scale(1)" : "scale(0.8)",
          transition: "transform 0.5s cubic-bezier(0.18, 1.25, 0.4, 1)",
        }}>
          <h1 style={{
            fontSize: "48px",
            fontWeight: "bold",
            marginBottom: "10px",
            color: "#ff4080",
            textShadow: "0 0 20px rgba(255, 64, 128, 0.5)",
          }}>GAME OVER</h1>
          
          <div style={{
            fontSize: "20px",
            marginBottom: "40px",
            color: "#ccc",
          }}>
            Your spaceship has been destroyed.
          </div>
          
          <div style={{
            fontSize: "36px",
            fontWeight: "bold",
            marginBottom: "40px",
            color: "#80ffff",
            textShadow: "0 0 15px rgba(0, 255, 255, 0.5)",
          }}>
            FINAL SCORE: {formatNumber(score)}
          </div>
          
          <button 
            onClick={restart}
            style={{
              background: "linear-gradient(135deg, #ff4080, #ff80ff)",
              color: "#fff",
              border: "none",
              padding: "15px 40px",
              fontSize: "20px",
              fontWeight: "bold",
              borderRadius: "8px",
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(255, 64, 128, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
            }}
          >
            <FaRedo style={{ marginRight: "10px" }} />
            PLAY AGAIN
          </button>
        </div>
      </div>
    </Html>
  );
};

export default GameOver;
