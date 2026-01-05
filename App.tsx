import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, PlayerState, RoundHistory, BetState } from './types';
import { GameDisplay } from './components/GameDisplay';
import { ControlPanel } from './components/ControlPanel';
import { HistoryBar } from './components/HistoryBar';
import { DepositModal } from './components/DepositModal';
import { WinPopup } from './components/WinPopup';
import { Menu, HelpCircle, ChevronLeft } from 'lucide-react';

const MAX_HISTORY = 20;

interface WinNotification {
  id: string;
  amount: number;
  multiplier: number;
}

const initialBetState: BetState = {
  amount: 20,
  isPlaced: false,
  cashedOut: false,
  cashOutMultiplier: null,
  winAmount: 0,
  autoBet: false,
  autoCashOut: false,
  autoCashOutMultiplier: 2.00
};

const App: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [countdown, setCountdown] = useState<number>(5.0);
  const [crashPoint, setCrashPoint] = useState<number>(0);
  const [history, setHistory] = useState<RoundHistory[]>([]);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  
  // Notification State (Array for stacking popups)
  const [winNotifications, setWinNotifications] = useState<WinNotification[]>([]);
  
  // Player State
  const [playerState, setPlayerState] = useState<PlayerState>({
    balance: 0, 
    bets: {
      panel1: { ...initialBetState },
      panel2: { ...initialBetState }
    }
  });

  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>(0);

  // --- Game Logic ---

  const startGame = useCallback(() => {
    setGameState(GameState.BETTING);
    setMultiplier(1.00);
    // Note: We do NOT clear winNotifications immediately so users can see their win after round ends briefly
    
    // Reset bets for new round
    setPlayerState(prev => ({
      ...prev,
      bets: {
        panel1: { ...prev.bets.panel1, isPlaced: false, cashedOut: false, cashOutMultiplier: null, winAmount: 0 },
        panel2: { ...prev.bets.panel2, isPlaced: false, cashedOut: false, cashOutMultiplier: null, winAmount: 0 }
      }
    }));

    setCountdown(5.0);
  }, []);

  const generateCrashPoint = (hasActiveBets: boolean) => {
    // RIGGED LOGIC:
    // If user bets: Crash LOW (1.00 - 1.80 usually) to take money
    // If user NO bets: Fly HIGH (2.00 - 100.00) to bait
    
    if (hasActiveBets) {
      // 40% chance of instant crash 1.00 - 1.20
      // 40% chance of 1.20 - 1.80
      // 20% chance of > 2.00 (Let them win sometimes to keep them hooked)
      const rand = Math.random();
      if (rand < 0.4) return 1.00 + Math.random() * 0.2;
      if (rand < 0.8) return 1.20 + Math.random() * 0.6;
      return 2.00 + Math.random() * 3.00;
    } else {
       // Bait mode: Make it fly high
       // Min 2.50
       return 2.50 + Math.random() * 20.00; 
    }
  };

  // Countdown Loop
  useEffect(() => {
    if (gameState === GameState.BETTING) {
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 0.1) {
            clearInterval(interval);
            handleLaunch();
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  const handleLaunch = () => {
    setGameState(GameState.FLYING);
  };
  
  // Launch Effect
  useEffect(() => {
    if (gameState === GameState.FLYING && crashPoint === 0) {
      const p1 = playerState.bets.panel1.isPlaced;
      const p2 = playerState.bets.panel2.isPlaced;
      const point = generateCrashPoint(p1 || p2);
      setCrashPoint(point);
      startTimeRef.current = Date.now();
      requestRef.current = requestAnimationFrame(updateFlight);
    }
  }, [gameState, playerState.bets.panel1.isPlaced, playerState.bets.panel2.isPlaced]);

  const updateFlight = useCallback(() => {
    if (gameState !== GameState.FLYING) return;
    
    const now = Date.now();
    const elapsedSeconds = (now - startTimeRef.current) / 1000;
    // Slower start, faster acceleration curve
    const newMultiplier = 1 + (0.08 * elapsedSeconds) + (0.04 * Math.pow(elapsedSeconds, 2.5));

    if (newMultiplier >= crashPoint && crashPoint > 0) {
      setMultiplier(crashPoint);
      setGameState(GameState.CRASHED);
      
      const newHistory: RoundHistory = {
        id: Math.random().toString(36).substr(2, 9),
        multiplier: crashPoint,
        timestamp: Date.now()
      };
      setHistory(prev => [...prev.slice(-(MAX_HISTORY - 1)), newHistory]);
      
      setCrashPoint(0);
      setTimeout(() => {
        startGame();
      }, 3000);
    } else if (crashPoint > 0) {
      setMultiplier(newMultiplier);
      requestRef.current = requestAnimationFrame(updateFlight);
    }
  }, [gameState, crashPoint, startGame]);

  useEffect(() => {
    if (gameState === GameState.FLYING && crashPoint > 0) {
      requestRef.current = requestAnimationFrame(updateFlight);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, crashPoint, updateFlight]);

  useEffect(() => {
    startGame();
  }, []);

  // --- Handlers ---

  const handleDepositSuccess = (amount: number) => {
    setPlayerState(prev => ({
      ...prev,
      balance: prev.balance + amount
    }));
  };

  const updateBetState = (panel: 'panel1' | 'panel2', newState: Partial<BetState>) => {
    setPlayerState(prev => ({
      ...prev,
      bets: {
        ...prev.bets,
        [panel]: { ...prev.bets[panel], ...newState }
      }
    }));
  };

  const placeBet = (panel: 'panel1' | 'panel2') => {
    const bet = playerState.bets[panel];
    if (playerState.balance >= bet.amount && !bet.isPlaced) {
      setPlayerState(prev => ({
        ...prev,
        balance: prev.balance - bet.amount,
        bets: {
          ...prev.bets,
          [panel]: { ...prev.bets[panel], isPlaced: true }
        }
      }));
    } else if (playerState.balance < bet.amount) {
      setIsDepositOpen(true);
    }
  };

  const cashOut = (panel: 'panel1' | 'panel2') => {
    const bet = playerState.bets[panel];
    if (gameState === GameState.FLYING && bet.isPlaced && !bet.cashedOut) {
      const win = bet.amount * multiplier;
      setPlayerState(prev => ({
        ...prev,
        balance: prev.balance + win,
        bets: {
          ...prev.bets,
          [panel]: { 
            ...prev.bets[panel], 
            cashedOut: true, 
            cashOutMultiplier: multiplier,
            winAmount: win
          }
        }
      }));
      
      // Add notification
      const id = Date.now().toString() + Math.random().toString();
      setWinNotifications(prev => [...prev, { id, amount: win, multiplier }]);
      
      // Auto remove after 4s
      setTimeout(() => {
        setWinNotifications(prev => prev.filter(n => n.id !== id));
      }, 4000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0c1d] text-white font-sans flex flex-col pb-16 relative">
      <DepositModal 
        isOpen={isDepositOpen} 
        onClose={() => setIsDepositOpen(false)}
        onDepositSuccess={handleDepositSuccess}
      />
      
      {/* Notifications Layer */}
      <div className="fixed top-24 left-0 right-0 z-50 flex flex-col items-center gap-2 pointer-events-none px-4">
        {winNotifications.map(n => (
          <WinPopup 
            key={n.id}
            amount={n.amount}
            multiplier={n.multiplier}
            onClose={() => setWinNotifications(prev => prev.filter(x => x.id !== n.id))}
          />
        ))}
      </div>

      <header className="px-4 py-2 flex justify-between items-center bg-[#1b1929] border-b border-white/5 shadow-md">
        <div className="flex items-center gap-4">
           <h1 className="font-black text-xl italic tracking-tighter text-[#9d72ff]">
             LUCKY<span className="text-white">JET</span>
           </h1>
           <HelpCircle size={20} className="text-gray-500" />
        </div>
        <div className="flex items-center gap-3">
           <div className="bg-[#232036] px-3 py-1 rounded-full border border-white/10 text-sm font-bold font-mono text-green-400">
              ₹ {playerState.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
           </div>
           <div className="p-2 bg-[#232036] rounded-lg border border-white/10">
              <Menu size={18} className="text-gray-400" />
           </div>
        </div>
      </header>

      <HistoryBar history={history} />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto w-full">
          
          <GameDisplay 
            gameState={gameState} 
            currentMultiplier={multiplier} 
            countdown={countdown}
          />

          <div className="p-3 flex flex-col gap-3 -mt-4 relative z-10">
             <ControlPanel 
                betState={playerState.bets.panel1}
                gameState={gameState} 
                currentMultiplier={multiplier}
                onUpdateBetState={(s) => updateBetState('panel1', s)}
                onPlaceBet={() => placeBet('panel1')}
                onCashOut={() => cashOut('panel1')}
              />

             <ControlPanel 
                betState={playerState.bets.panel2}
                gameState={gameState} 
                currentMultiplier={multiplier}
                onUpdateBetState={(s) => updateBetState('panel2', s)}
                onPlaceBet={() => placeBet('panel2')}
                onCashOut={() => cashOut('panel2')}
              />
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-[#1b1929] border-t border-white/5 px-4 py-3 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
           <button className="text-gray-400 flex items-center gap-1 text-sm font-medium">
             <ChevronLeft size={16} />
             Back
           </button>

           <div className="flex flex-col items-center">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">Balance</span>
              <span className="text-sm font-bold">₹ {playerState.balance.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
           </div>

           <button 
             onClick={() => setIsDepositOpen(true)}
             className="bg-[#00b359] hover:bg-[#009e4f] text-white px-6 py-2 rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(0,179,89,0.3)] transition-all active:scale-95"
           >
             DEPOSIT
           </button>
        </div>
      </div>

    </div>
  );
};

export default App;