import React from 'react';
import { X } from 'lucide-react';

interface WinPopupProps {
  amount: number;
  multiplier: number;
  onClose?: () => void;
}

export const WinPopup: React.FC<WinPopupProps> = ({ amount, multiplier, onClose }) => {
  return (
    <div className="pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="relative bg-[#1e3a23] border-[1.5px] border-[#4ade80] rounded-full p-2 pl-6 pr-10 flex items-center gap-4 shadow-[0_8px_30px_rgb(0,0,0,0.5)] min-w-[320px]">
        
        {/* Left Side: Text and Multiplier */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-green-100 font-bold leading-tight whitespace-nowrap">You have cashed out!</span>
          <span className="text-2xl font-black text-white leading-none drop-shadow-md">{multiplier.toFixed(2)}x</span>
        </div>

        {/* Right Side: Win Amount Pill */}
        <div className="ml-auto bg-[#65cc18] rounded-full px-5 py-1.5 flex flex-col items-center shadow-lg border border-[#a3e635] min-w-[140px]">
           <span className="text-[10px] text-white font-bold uppercase leading-tight">Win INR</span>
           <span className="text-xl font-black text-white leading-none drop-shadow-sm">
             {amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
           </span>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
        >
          <X size={16} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};