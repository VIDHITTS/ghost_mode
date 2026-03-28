const StatsCard = ({ label, value, max, ghostValue, icon, isRank }) => {
  // Determine if it's a win
  let isWinning = value > ghostValue;
  if (isRank) {
    if (value === 0) isWinning = false;
    else if (ghostValue === 0) isWinning = true;
    else isWinning = value < ghostValue;
  }

  // Calculate percentage increase
  let diffPercent = 0;
  if (ghostValue > 0) {
    if (isRank) {
      diffPercent = Math.round(((ghostValue - value) / ghostValue) * 100);
    } else {
      diffPercent = Math.round(((value - ghostValue) / ghostValue) * 100);
    }
  } else if (value > 0) {
    diffPercent = 100; // From 0 to something is a 100%+ improvement
  }

  return (
    <div className="glass-panel p-5 relative overflow-hidden group">
      {/* Background glow when winning */}
      {isWinning && (
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-ghost-600/20 rounded-full blur-2xl group-hover:bg-ghost-500/30 transition-all duration-500"></div>
      )}
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="text-dark-400 font-medium text-sm inline-flex items-center gap-2">
          <span>{icon}</span> {label}
        </div>
        
        {/* Difference badge */}
        {ghostValue !== undefined && (
          <div className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
            isWinning 
              ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20' 
              : diffPercent === 0 
                ? 'bg-dark-800 text-dark-300' 
                : 'bg-neon-pink/10 text-neon-pink border border-neon-pink/20'
          }`}>
            {isWinning ? '+' : ''}{diffPercent}%
          </div>
        )}
      </div>
      
      <div className="flex items-end gap-2 relative z-10">
        <div className="text-4xl font-black font-mono tracking-tight text-white drop-shadow-md">
          {isRank && value === 0 ? '-' : value.toLocaleString()}
        </div>
        {max && (
          <div className="text-dark-400 font-mono text-lg font-medium mb-1">
            / {max}
          </div>
        )}
      </div>

      {ghostValue !== undefined && (
        <div className="mt-3 text-xs text-dark-400 font-medium flex items-center gap-1.5 relative z-10">
          <span className="opacity-70">👻 Ghost:</span> 
          <span className="font-mono text-dark-200">{isRank && ghostValue === 0 ? 'Unranked' : ghostValue.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
