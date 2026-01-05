import React, { useEffect } from 'react';
import { GameState, BetState } from '../types';
import { Minus, Plus } from 'lucide-react';

interface ControlPanelProps {
  betState: BetState;
  gameState: GameState;
  currentMultiplier: number;
  onUpdateBetState: (newState: Partial<BetState>) => void;
  onPlaceBet: () => void;
  onCashOut: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  betState,
  gameState, 
  currentMultiplier,
  onUpdateBetState,
  onPlaceBet,
  onCashOut
}) => {
  
  // Handle Auto Bet Trigger
  useEffect(() => {
    if (betState.autoBet && gameState === GameState.BETTING && !betState.isPlaced) {
      // Small delay to simulate human timing or ensure state is ready
      const timer = setTimeout(() => {
        onPlaceBet();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [betState.autoBet, gameState, betState.isPlaced, onPlaceBet]);

  // Handle Auto Cash Out Trigger
  useEffect(() => {
    if (betState.autoCashOut && betState.isPlaced && !betState.cashedOut && gameState === GameState.FLYING) {
      if (currentMultiplier >= betState.autoCashOutMultiplier) {
        onCashOut();
      }
    }
  }, [betState.autoCashOut, betState.isPlaced, betState.cashedOut, betState.autoCashOutMultiplier, currentMultiplier, gameState, onCashOut]);

  const handleAdjustBet = (delta: number) => {
    onUpdateBetState({ amount: Math.max(10, betState.amount + delta) });
  };

  const isBetActive = betState.isPlaced && !betState.cashedOut;
  const canBet = gameState === GameState.BETTING || gameState === GameState.CRASHED || gameState === GameState.IDLE;
  // If crashed/flying, button is "Waiting" if placed, or disabled if not placed (in fly mode)

  return (
    <div className="w-full bg-[#232036] p-3 rounded-2xl border border-white/5 flex flex-col gap-3">
      
      {/* Top Toggles */}
      <div className="flex justify-between items-center text-xs px-1">
         <div 
           className="flex items-center gap-2 cursor-pointer" 
           onClick={() => onUpdateBetState({ autoBet: !betState.autoBet })}
         >
            <div className={`w-8 h-4 rounded-full relative transition-colors ${betState.autoBet ? 'bg-[#7a48ea]' : 'bg-[#181524] border border-white/10'}`}>
               <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${betState.autoBet ? 'left-4.5' : 'left-0.5'}`}></div>
            </div>
            <span className={betState.autoBet ? "text-white" : "text-gray-400"}>Auto bet</span>
         </div>
         <div className="flex items-center gap-2">
            <span 
              className="text-gray-400 cursor-pointer"
              onClick={() => onUpdateBetState({ autoCashOut: !betState.autoCashOut })}
            >Auto cash out</span>
            <input 
              type="number"
              value={betState.autoCashOutMultiplier}
              onChange={(e) => onUpdateBetState({ autoCashOutMultiplier: parseFloat(e.target.value) })}
              className={`w-16 bg-[#181524] px-2 py-0.5 rounded border ${betState.autoCashOut ? 'border-[#7a48ea] text-white' : 'border-white/10 text-gray-500'} font-mono text-xs focus:outline-none`}
              disabled={!betState.autoCashOut}
            />
             <div 
               className={`w-8 h-4 rounded-full relative transition-colors cursor-pointer ${betState.autoCashOut ? 'bg-[#7a48ea]' : 'bg-[#181524] border border-white/10'}`}
               onClick={() => onUpdateBetState({ autoCashOut: !betState.autoCashOut })}
             >
               <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${betState.autoCashOut ? 'left-4.5' : 'left-0.5'}`}></div>
            </div>
         </div>
      </div>

      {/* Main Controls Grid */}
      <div className="flex gap-2 h-14 md:h-16">
        
        {/* Left: Input */}
        <div className="flex-1 bg-[#100e19] rounded-xl relative border border-white/5 p-1 flex flex-col justify-between">
           <div className="flex items-center justify-between h-full px-1">
              <button 
                onClick={() => handleAdjustBet(-10)}
                className="w-8 h-8 rounded-lg bg-[#232036] text-gray-400 flex items-center justify-center hover:bg-[#322f46]"
                disabled={betState.isPlaced}
              >
                <Minus size={14} />
              </button>
              
              <div className="flex-1 text-center font-bold text-white text-lg">
                {betState.amount}
              </div>

              <button 
                 onClick={() => handleAdjustBet(10)}
                 className="w-8 h-8 rounded-lg bg-[#232036] text-gray-400 flex items-center justify-center hover:bg-[#322f46]"
                 disabled={betState.isPlaced}
              >
                <Plus size={14} />
              </button>
           </div>
        </div>

        {/* Right: Big Button */}
        <div className="w-1/3 md:w-40">
           {!isBetActive ? (
             <button
               onClick={onPlaceBet}
               disabled={!canBet || (betState.isPlaced && !betState.cashedOut)} 
               className={`w-full h-full rounded-xl font-bold text-sm md:text-base flex flex-col items-center justify-center shadow-lg transition-all active:scale-95
                 ${betState.isPlaced 
                    ? 'bg-[#2a273f] border border-[#7a48ea] text-[#7a48ea] cursor-default' 
                    : 'bg-[#7a48ea] text-white hover:bg-[#693bd4] shadow-[#7a48ea]/20'}
                 ${(!canBet && !betState.isPlaced) && 'opacity-50 cursor-not-allowed'}
               `}
             >
               {betState.isPlaced ? (
                 <>
                   <span>WAITING</span>
                   <span className="text-[10px] opacity-70">FOR NEXT ROUND</span>
                 </>
               ) : (
                 <>
                   <span className="text-lg">BET</span>
                 </>
               )}
             </button>
           ) : (
             <button
                onClick={onCashOut}
                className="w-full h-full bg-[#ff8a00] hover:bg-[#e67c00] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 active:scale-95 flex flex-col items-center justify-center border-b-4 border-[#cc6e00]"
              >
                <span className="text-xs opacity-90">CASH OUT</span>
                <span className="text-lg leading-none">
                  ₹{(betState.amount * currentMultiplier).toFixed(0)}
                </span>
              </button>
           )}
        </div>

      </div>
      
      {/* Presets Row */}
      <div className="grid grid-cols-4 gap-2">
         {[50, 100, 200, 500].map(val => (
           <button 
             key={val}
             onClick={() => onUpdateBetState({ amount: betState.amount + val })}
             disabled={betState.isPlaced}
             className="bg-[#181524] hover:bg-[#322f46] text-gray-400 text-xs py-1.5 rounded border border-white/5 transition-colors disabled:opacity-50"
           >
             +{val}
           </button>
         ))}
      </div>

    </div>
  );
};