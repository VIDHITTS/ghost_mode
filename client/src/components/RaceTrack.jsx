import { motion } from 'framer-motion';

const RaceTrack = ({ label, ghostValue, youValue, max, icon, currentRank, ghostRank }) => {
  // Safe calculation to avoid NaN
  const safeMax = Math.max(ghostValue, youValue, max || 1);
  const ghostPercent = Math.min(100, Math.round((ghostValue / safeMax) * 100));
  const youPercent = Math.min(100, Math.round((youValue / safeMax) * 100));
  
  // Is this a metric where lower is better? (like Leaderboard Rank)
  const isReverseMetric = label.toLowerCase().includes('rank');
  
  // Determine if winning
  let isWinning = youValue > ghostValue;
  if (isReverseMetric) {
    // For rank, lower number is better, but 0 means unranked (worst)
    if (youValue === 0) isWinning = false;
    else if (ghostValue === 0) isWinning = true;
    else isWinning = youValue < ghostValue;
  }
  
  // Format the display value
  const formatValue = (val) => {
    if (isReverseMetric && val === 0) return "Unranked";
    if (label.includes("XP")) return val.toLocaleString();
    return val;
  };

  return (
    <div className="mb-6 last:mb-0">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold text-dark-300 flex items-center gap-2 uppercase tracking-wide">
          <span className="text-lg">{icon}</span> {label}
        </h3>
        {isWinning ? (
          <span className="text-xs font-bold text-neon-cyan bg-neon-cyan/10 px-2 py-0.5 rounded uppercase tracking-wider">
            Winning
          </span>
        ) : (
          <span className="text-xs font-bold text-neon-pink bg-neon-pink/10 px-2 py-0.5 rounded uppercase tracking-wider">
            Falling Behind
          </span>
        )}
      </div>
      
      <div className="glass-panel p-4 relative overflow-hidden">
        {/* The Track Grid Background */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '10% 100%' }}>
        </div>

        {/* Ghost Path (Top) */}
        <div className="relative z-10 h-8 mb-4 group">
          <div className="absolute left-0 top-0 bottom-0 bg-dark-800 rounded-lg w-full"></div>
          
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${ghostPercent}%` }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            className={`absolute left-0 top-0 bottom-0 bg-dark-500 rounded-lg overflow-hidden flex items-center justify-end pr-3 border border-dark-400`}
          >
            {ghostPercent > 10 && (
              <span className="text-xs font-mono font-bold text-dark-200 mix-blend-difference z-20">
                {formatValue(ghostValue)}
              </span>
            )}
          </motion.div>
          
          {/* Ghost Icon Indicator */}
          <motion.div 
             initial={{ left: 0 }}
             animate={{ left: `calc(${ghostPercent}% - 14px)` }}
             transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
             className="absolute top-1/2 -translate-y-1/2 w-7 h-7 bg-dark-700 border-2 border-dark-400 rounded-full flex items-center justify-center z-20 shadow-lg text-sm"
          >
            👻
          </motion.div>
          
          <div className="absolute right-0 top-0 bottom-0 flex items-center pr-3">
            <span className="text-xs font-bold text-dark-500 uppercase tracking-widest">Ghost</span>
          </div>
        </div>

        {/* You Path (Bottom) */}
        <div className="relative z-10 h-8 group">
          <div className="absolute left-0 top-0 bottom-0 bg-dark-800 rounded-lg w-full border border-dark-700/50 hover:border-dark-600 transition-colors"></div>
          
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${youPercent}%` }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
            className={`absolute left-0 top-0 bottom-0 rounded-lg overflow-hidden flex items-center justify-end pr-3 border 
              ${isWinning ? 'bg-gradient-to-r from-ghost-700 to-ghost-500 border-ghost-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]' 
                          : 'bg-dark-600 border-dark-500'}`}
          >
            {/* Energy pulse effect if winning */}
            {isWinning && (
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full -translate-x-[100%] animate-[slideInRight_2s_infinite]"></div>
            )}
            
            {youPercent > 10 && (
              <span className="text-xs font-mono font-bold text-white z-20 drop-shadow-md">
                {formatValue(youValue)}
              </span>
            )}
          </motion.div>
          
          {/* Player Icon Indicator */}
          <motion.div 
             initial={{ left: 0 }}
             animate={{ left: `calc(${youPercent}% - 14px)` }}
             transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
             className={`absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center z-20 shadow-[0_0_10px_rgba(0,0,0,0.5)] border-2 text-sm
               ${isWinning ? 'bg-ghost-900 border-neon-cyan animate-pulse' : 'bg-dark-800 border-dark-400'}`}
          >
            👤
          </motion.div>
          
          <div className="absolute right-0 top-0 bottom-0 flex items-center pr-3">
            <span className="text-xs font-bold text-white uppercase tracking-widest drop-shadow-md">You</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RaceTrack;
