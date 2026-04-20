import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Point {
  x: number;
  y: number;
}

interface PlayerObj {
  x: number;
  y: number;
  team: 'home' | 'away';
  isUser: boolean;
  color: string;
  id: string;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface Props {
  onGameOver: (score: { home: number; away: number }) => void;
  homeTeamName: string;
  awayTeamName: string;
}

export const FootballGame: React.FC<Props> = ({ onGameOver, homeTeamName, awayTeamName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState({ home: 0, away: 0 });
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds per half
  const [half, setHalf] = useState(1);
  const [isHalfTime, setIsHalfTime] = useState(false);
  const [goalFeedback, setGoalFeedback] = useState<'home' | 'away' | null>(null);
  const [isGoalPaused, setIsGoalPaused] = useState(false);
  
  const FIELD_WIDTH = 400;
  const FIELD_HEIGHT = 600;
  const PLAYER_RADIUS = 12;
  const BALL_RADIUS = 6;
  const GOAL_WIDTH = 120;

  const gameState = useRef({
    players: [] as PlayerObj[],
    ball: { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2, vx: 0, vy: 0, radius: BALL_RADIUS } as Ball,
    keys: {} as Record<string, boolean>,
    matchActive: true,
  });

  const resetBall = () => {
    gameState.current.ball = { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2, vx: 0, vy: 0, radius: BALL_RADIUS };
  };

  const initializePlayers = () => {
    const players: PlayerObj[] = [
      { id: 'h1', x: FIELD_WIDTH / 2, y: FIELD_HEIGHT * 0.8, team: 'home', isUser: true, color: '#fbc02d' },
      { id: 'h2', x: FIELD_WIDTH * 0.25, y: FIELD_HEIGHT * 0.7, team: 'home', isUser: false, color: '#fbc02d' },
      { id: 'h3', x: FIELD_WIDTH * 0.75, y: FIELD_HEIGHT * 0.7, team: 'home', isUser: false, color: '#fbc02d' },
      
      { id: 'a1', x: FIELD_WIDTH / 2, y: FIELD_HEIGHT * 0.2, team: 'away', isUser: false, color: '#ffffff' },
      { id: 'a2', x: FIELD_WIDTH * 0.25, y: FIELD_HEIGHT * 0.3, team: 'away', isUser: false, color: '#ffffff' },
      { id: 'a3', x: FIELD_WIDTH * 0.75, y: FIELD_HEIGHT * 0.3, team: 'away', isUser: false, color: '#ffffff' },
    ];
    gameState.current.players = players;
    resetBall();
  };

  const handleGoal = (team: 'home' | 'away') => {
    setGoalFeedback(team);
    setIsGoalPaused(true);
    setTimeout(() => {
      setGoalFeedback(null);
      setIsGoalPaused(false);
      resetBall();
    }, 1500);
  };

  useEffect(() => {
    initializePlayers();

    const handleKeyDown = (e: KeyboardEvent) => gameState.current.keys[e.key] = true;
    const handleKeyUp = (e: KeyboardEvent) => gameState.current.keys[e.key] = false;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationId: number;
    const gameLoop = () => {
      update();
      draw();
      if (gameState.current.matchActive) {
        animationId = requestAnimationFrame(gameLoop);
      }
    };

    const update = () => {
      if (!gameState.current.matchActive || isHalfTime || isGoalPaused) return;

      const { players, ball, keys } = gameState.current;

      // User movement
      const user = players.find(p => p.isUser);
      if (user) {
        const speed = 4;
        if (keys['ArrowUp'] || keys['w']) user.y -= speed;
        if (keys['ArrowDown'] || keys['s']) user.y += speed;
        if (keys['ArrowLeft'] || keys['a']) user.x -= speed;
        if (keys['ArrowRight'] || keys['d']) user.x += speed;
      }

      // AI movement & All player boundaries
      players.forEach(p => {
        if (!p.isUser) {
          const aiSpeed = 2.4;
          const dy = ball.y - p.y;
          const dx = ball.x - p.x;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          // Chasing logic (only if nearby)
          if (dist < 250) {
            // Add a bit of randomness to avoid perfect overlapping
            const noise = (Math.random() - 0.5) * 0.5;
            p.x += (dx / dist) * aiSpeed + noise;
            p.y += (dy / dist) * aiSpeed + noise;
          }

          // SEPARATION: Avoid bunching up with other players
          players.forEach(other => {
            if (p.id === other.id) return;
            const pdx = p.x - other.x;
            const pdy = p.y - other.y;
            const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
            const minSpace = PLAYER_RADIUS * 2.5;
            if (pdist < minSpace) {
               const pushForce = 1.2;
               p.x += (pdx / pdist) * pushForce;
               p.y += (pdy / pdist) * pushForce;
            }
          });
        }

        // BOUNDARY ENFORCEMENT for everyone (home/away)
        p.x = Math.max(PLAYER_RADIUS + 10, Math.min(FIELD_WIDTH - PLAYER_RADIUS - 10, p.x));
        p.y = Math.max(PLAYER_RADIUS + 10, Math.min(FIELD_HEIGHT - PLAYER_RADIUS - 10, p.y));
      });

      // Ball movement & physics
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= 0.98; // Friction
      ball.vy *= 0.98;

      // Wall collisions
      if (ball.x < ball.radius + 10 || ball.x > FIELD_WIDTH - ball.radius - 10) ball.vx *= -0.8;
      
      // Goal detection
      const inGoalX = ball.x > (FIELD_WIDTH - GOAL_WIDTH) / 2 && ball.x < (FIELD_WIDTH + GOAL_WIDTH) / 2;
      if (ball.y < ball.radius + 10) {
        if (inGoalX) {
          setScore(s => ({ ...s, home: s.home + 1 }));
          handleGoal('home');
        } else {
          ball.vy *= -0.8;
          ball.y = ball.radius + 11;
        }
      }
      if (ball.y > FIELD_HEIGHT - ball.radius - 10) {
        if (inGoalX) {
          setScore(s => ({ ...s, away: s.away + 1 }));
          handleGoal('away');
        } else {
          ball.vy *= -0.8;
          ball.y = FIELD_HEIGHT - ball.radius - 11;
        }
      }

      // Player-Ball collision
      players.forEach(p => {
        const dx = ball.x - p.x;
        const dy = ball.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < PLAYER_RADIUS + ball.radius) {
          const angle = Math.atan2(dy, dx);
          const force = 8.5;
          ball.vx = Math.cos(angle) * force;
          ball.vy = Math.sin(angle) * force;
        }
      });
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear
      ctx.fillStyle = '#064e3b'; // Grassy dark green
      ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

      // Pitch lines
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, FIELD_WIDTH - 20, FIELD_HEIGHT - 20);
      
      // Outer border (The requested barrier)
      ctx.strokeStyle = '#fbc02d';
      ctx.lineWidth = 4;
      ctx.strokeRect(5, 5, FIELD_WIDTH - 10, FIELD_HEIGHT - 10);

      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.moveTo(10, FIELD_HEIGHT / 2);
      ctx.lineTo(FIELD_WIDTH - 10, FIELD_HEIGHT / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 50, 0, Math.PI * 2);
      ctx.stroke();

      // Goals
      ctx.strokeStyle = '#fbc02d';
      ctx.lineWidth = 4;
      ctx.strokeRect((FIELD_WIDTH - GOAL_WIDTH) / 2, 0, GOAL_WIDTH, 15);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect((FIELD_WIDTH - GOAL_WIDTH) / 2, FIELD_HEIGHT - 15, GOAL_WIDTH, 15);

      // Ball
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(gameState.current.ball.x, gameState.current.ball.y, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // Players
      gameState.current.players.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, PLAYER_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        if (p.isUser) {
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, PLAYER_RADIUS + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isHalfTime, isGoalPaused]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isHalfTime || !gameState.current.matchActive) return;

      setTimeLeft(t => {
        if (t <= 1) {
          if (half === 1) {
            setIsHalfTime(true);
            return 0;
          } else {
            clearInterval(timer);
            gameState.current.matchActive = false;
            setTimeout(() => onGameOver(score), 2000);
            return 0;
          }
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [half, isHalfTime, score]);

  const startSecondHalf = () => {
    setHalf(2);
    setTimeLeft(60);
    setIsHalfTime(false);
    initializePlayers();
  };

  return (
    <div className="flex flex-col items-center gap-4 relative">
      <div className="flex justify-between w-full px-4 font-black italic tracking-widest text-lg">
        <div className="flex flex-col items-center">
            <span className="text-[9px] uppercase text-text-dim tracking-widest">{homeTeamName}</span>
            <span className={score.home > score.away ? 'text-brand-primary' : ''}>{score.home}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
            <div className="text-brand-blue bg-black/40 px-3 py-1 rounded-full text-base">
                {timeLeft}s
            </div>
            <span className="text-[8px] font-black uppercase text-brand-primary tracking-widest">
                {half === 1 ? '1-Taym' : '2-Taym'}
            </span>
        </div>
        <div className="flex flex-col items-center">
            <span className="text-[9px] uppercase text-text-dim tracking-widest">{awayTeamName}</span>
            <span className={score.away > score.home ? 'text-white' : ''}>{score.away}</span>
        </div>
      </div>
      
      <div className="relative border-4 border-white/5 rounded-[40px] overflow-hidden shadow-2xl">
        <canvas 
          ref={canvasRef} 
          width={FIELD_WIDTH} 
          height={FIELD_HEIGHT}
          className="max-w-full h-auto"
        />
        
        {/* Half Time Overlay */}
        <AnimatePresence>
          {isHalfTime && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center z-50"
            >
               <h3 className="text-4xl font-black italic uppercase text-brand-primary mb-2">Tanaffus</h3>
               <p className="text-white/60 text-xs font-bold uppercase mb-8">Tayyormisiz?</p>
               <button 
                  onClick={startSecondHalf}
                  className="btn-primary w-full"
               >
                  2-Taymni Boshlash
               </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-0 pointer-events-none border-[24px] border-black/20 rounded-[40px]" />
        
        {/* Goal Feedback */}
        <AnimatePresence>
          {goalFeedback && (
            <motion.div 
               initial={{ scale: 0.5, opacity: 0 }}
               animate={{ scale: 1.2, opacity: 1 }}
               exit={{ scale: 2, opacity: 0 }}
               className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            >
               <div className="bg-brand-primary text-black px-10 py-5 rounded-2xl font-black italic text-5xl shadow-[0_0_50px_rgba(251,192,45,0.6)] uppercase tracking-tighter">
                  GOL!
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-[10px] font-bold text-text-dim uppercase tracking-widest flex gap-4">
        <span>WASD / YO'NALISH TUGMALARI: HARAKAT</span>
      </div>
    </div>
  );
};
