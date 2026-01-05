import React, { useEffect, useRef, useState } from 'react';
import { GameState } from '../types';

interface GameDisplayProps {
  gameState: GameState;
  currentMultiplier: number;
  countdown: number;
}

export const GameDisplay: React.FC<GameDisplayProps> = ({ gameState, currentMultiplier, countdown }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stars, setStars] = useState<{ x: number; y: number; size: number; alpha: number }[]>([]);

  // Initialize stars
  useEffect(() => {
    const initialStars = Array.from({ length: 80 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2,
      alpha: Math.random() * 0.8 + 0.2
    }));
    setStars(initialStars);
  }, []);

  // Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const { clientWidth, clientHeight } = containerRef.current!;
      if (canvas.width !== clientWidth || canvas.height !== clientHeight) {
        canvas.width = clientWidth;
        canvas.height = clientHeight;
      }
      const w = canvas.width;
      const h = canvas.height;

      // 1. Background
      const bgGradient = ctx.createLinearGradient(0, 0, 0, h);
      bgGradient.addColorStop(0, '#100e19');
      bgGradient.addColorStop(1, '#1b1629');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, w, h);

      // 2. Stars
      stars.forEach(star => {
        let x = star.x;
        if (gameState === GameState.FLYING) {
           x -= 0.05 * currentMultiplier; 
        }
        const displayX = ((x % 100) + 100) % 100;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc((displayX / 100) * w, (star.y / 100) * h, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Clouds
      const drawCloud = (cx: number, cy: number, scale: number) => {
          ctx.fillStyle = 'rgba(100, 100, 150, 0.1)';
          ctx.beginPath();
          ctx.arc(cx, cy, 30 * scale, 0, Math.PI * 2);
          ctx.arc(cx + 25 * scale, cy - 10 * scale, 35 * scale, 0, Math.PI * 2);
          ctx.arc(cx + 50 * scale, cy, 30 * scale, 0, Math.PI * 2);
          ctx.fill();
      };
      drawCloud(w * 0.2, h - 20, 1);
      drawCloud(w * 0.8, h - 40, 1.5);

      // 4. Character
      if (gameState === GameState.FLYING || gameState === GameState.CRASHED) {
        const t = Math.min((currentMultiplier - 1) / 5, 1);
        const currentX = w * 0.2 + (w * 0.6) * t; 
        const currentY = h * 0.8 - (h * 0.6) * Math.pow(t, 0.8); 

        // Trail Curve
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.quadraticCurveTo(w * 0.2, h, currentX, currentY);
        ctx.strokeStyle = '#9d72ff'; 
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.save();
        ctx.translate(currentX, currentY);
        
        if (gameState !== GameState.CRASHED) {
          const bounce = Math.sin(Date.now() / 100) * 2;
          ctx.translate(0, bounce);

          // Jetpack Flames
          const flameSize = Math.random() * 10 + 10;
          ctx.fillStyle = '#ff8a00';
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#ff4500';
          ctx.beginPath();
          ctx.moveTo(-10, 5);
          ctx.lineTo(-25 - flameSize, 10);
          ctx.lineTo(-10, 15);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Character Body (Simplified Lucky Jet style)
          // Backpack
          ctx.fillStyle = '#5c4d96';
          ctx.fillRect(-12, -8, 14, 20);

          // Suit
          ctx.fillStyle = '#8f68f2';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();

          // Visor/Glasses
          ctx.fillStyle = '#111';
          ctx.fillRect(4, -4, 10, 6);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(4, -4, 10, 6);

          // Arm holding controls
          ctx.strokeStyle = '#8f68f2';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, 5);
          ctx.lineTo(10, 10);
          ctx.stroke();

        } else {
          ctx.font = '40px Arial';
          ctx.fillText("💥", -20, 10);
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, currentMultiplier, stars]);

  return (
    <div ref={containerRef} className="relative w-full h-56 md:h-72 bg-[#0f0c1d] overflow-hidden border-b border-white/5">
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {gameState === GameState.BETTING && (
          <div className="flex flex-col items-center">
            <div className="text-xl font-bold text-white mb-2 uppercase tracking-widest opacity-80">Loading</div>
            <div className="w-32 h-1.5 bg-[#232036] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#7a48ea]"
                style={{ width: `${(countdown / 5) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[#7a48ea] font-mono">{countdown.toFixed(1)}s</div>
          </div>
        )}

        {gameState !== GameState.BETTING && (
          <div className="text-center z-10">
             <div className={`text-5xl md:text-7xl font-black font-sans tracking-tight drop-shadow-2xl ${
               gameState === GameState.CRASHED ? 'text-[#ff4444]' : 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-white'
             }`}>
               {currentMultiplier.toFixed(2)}x
             </div>
             {gameState === GameState.CRASHED && (
               <div className="text-[#ff4444] font-bold text-lg mt-1">FLEW AWAY</div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};