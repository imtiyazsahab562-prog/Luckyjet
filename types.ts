export enum GameState {
  IDLE = 'IDLE',
  BETTING = 'BETTING',
  FLYING = 'FLYING',
  CRASHED = 'CRASHED',
}

export interface RoundHistory {
  id: string;
  multiplier: number;
  timestamp: number;
}

export interface BetState {
  amount: number;
  isPlaced: boolean;
  cashedOut: boolean;
  cashOutMultiplier: number | null;
  winAmount: number;
  autoBet: boolean;
  autoCashOut: boolean;
  autoCashOutMultiplier: number;
}

export interface PlayerState {
  balance: number;
  bets: {
    panel1: BetState;
    panel2: BetState;
  };
}

export interface AIAnalysisResult {
  message: string;
  mood: 'bullish' | 'bearish' | 'cautious' | 'crazy';
}