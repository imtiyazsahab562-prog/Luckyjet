import React, { useEffect, useState } from 'react';
import { RoundHistory, AIAnalysisResult } from '../types';
import { analyzeGameHistory } from '../services/geminiService';
import { Bot, Sparkles } from 'lucide-react';

interface AIAnalysisProps {
  history: RoundHistory[];
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ history }) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Analyze whenever history changes significantly (e.g. every 5 rounds) or manual trigger
  // For demo, let's allow manual trigger or auto trigger on mount/updates
  
  const handleAnalyze = async () => {
    if (history.length < 3) return;
    setLoading(true);
    const result = await analyzeGameHistory(history);
    setAnalysis(result);
    setLoading(false);
  };

  useEffect(() => {
    // Auto analyze on load if we have history
    if (history.length > 0 && !analysis) {
      handleAnalyze();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history.length]); 

  if (history.length < 3) return null;

  return (
    <div className="w-full bg-gradient-to-r from-indigo-900 to-purple-900 p-4 rounded-xl border border-indigo-700 shadow-lg relative overflow-hidden mt-4">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Bot size={64} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-indigo-200 font-bold flex items-center gap-2">
            <Sparkles size={16} className="text-yellow-400" />
            Gemini Aviator Advisor
          </h3>
          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className="text-xs bg-indigo-800 hover:bg-indigo-700 text-white px-2 py-1 rounded border border-indigo-600 transition-colors"
          >
            {loading ? 'Thinking...' : 'Refresh Analysis'}
          </button>
        </div>

        {analysis ? (
          <div className="bg-black/30 p-3 rounded-lg border border-indigo-500/30">
            <div className="flex items-start gap-3">
              <div className={`text-2xl p-2 rounded-full ${
                analysis.mood === 'bullish' ? 'bg-green-500/20 text-green-400' :
                analysis.mood === 'bearish' ? 'bg-red-500/20 text-red-400' :
                analysis.mood === 'crazy' ? 'bg-purple-500/20 text-purple-400' :
                'bg-yellow-500/20 text-yellow-400'
              }`}>
                {analysis.mood === 'bullish' ? '🚀' :
                 analysis.mood === 'bearish' ? '📉' :
                 analysis.mood === 'crazy' ? '🤪' : '🛡️'}
              </div>
              <div>
                <p className="text-sm text-indigo-100 font-medium italic">"{analysis.message}"</p>
                <div className="flex gap-2 mt-2">
                   <span className="text-[10px] uppercase tracking-wider bg-indigo-950 px-2 py-0.5 rounded text-indigo-300">
                     Mood: {analysis.mood}
                   </span>
                   <span className="text-[10px] text-indigo-400 flex items-center">
                     AI Prediction (For Fun Only)
                   </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-indigo-300 text-sm italic">Analyze past flights to get a prediction...</div>
        )}
      </div>
    </div>
  );
};