import React from 'react';
import { RoundHistory } from '../types';
import { Clock } from 'lucide-react';

interface HistoryBarProps {
  history: RoundHistory[];
}

export const HistoryBar: React.FC<HistoryBarProps> = ({ history }) => {
  return (
    <div className="w-full bg-[#1b1929] p-2 flex items-center h-12 z-10 relative">
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#1b1929] to-transparent pointer-events-none z-20"></div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar items-center w-full px-1">
        {history.slice().reverse().map((round) => {
          let colorClass = 'bg-[#322f46] text-slate-300'; // Default < 2x
          if (round.multiplier >= 10) {
            colorClass = 'bg-[#ff8a00] text-white font-bold'; // Gold/Orange
          } else if (round.multiplier >= 2) {
            colorClass = 'bg-[#7a48ea] text-white font-bold'; // Purple
          } else {
             colorClass = 'bg-[#3b4a6b] text-[#9faec9]'; // Blueish Grey for low
          }

          return (
            <div
              key={round.id}
              className={`px-3 py-0.5 rounded-md text-xs font-bold font-mono min-w-[3.5rem] text-center shrink-0 border border-white/5 ${colorClass}`}
            >
              {round.multiplier.toFixed(2)}x
            </div>
          );
        })}
        {history.length === 0 && (
          <div className="flex items-center text-[#555] text-xs">
            <Clock size={12} className="mr-1"/> History will appear here
          </div>
        )}
      </div>
    </div>
  );
};