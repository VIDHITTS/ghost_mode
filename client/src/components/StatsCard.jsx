const StatsCard = ({ label, value, max, ghostValue, isRank }) => {
  let isWinning = value > ghostValue;
  if (isRank) {
    if (value === 0) isWinning = false;
    else if (ghostValue === 0) isWinning = true;
    else isWinning = value < ghostValue;
  }

  let diffPercent = 0;
  if (ghostValue > 0) {
    if (isRank) {
      diffPercent = Math.round(((ghostValue - value) / ghostValue) * 100);
    } else {
      diffPercent = Math.round(((value - ghostValue) / ghostValue) * 100);
    }
  } else if (value > 0) {
    diffPercent = 100;
  }

  return (
    <div className="glass-panel p-5 bg-dark-900 border-dark-800">
      <div className="flex justify-between items-start mb-3">
        <div className="text-dark-400 font-semibold text-xs tracking-wide uppercase">
          {label}
        </div>
      </div>
      
      <div className="flex items-baseline gap-2 mb-2">
        <div className="text-3xl font-bold tracking-tight text-white">
          {isRank && value === 0 ? '-' : value.toLocaleString()}
        </div>
        {max && (
          <div className="text-dark-500 text-sm font-medium">
            / {max}
          </div>
        )}
      </div>

      {ghostValue !== undefined && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-dark-800">
          <div className={`flex items-center gap-1 text-xs font-semibold ${
            isWinning ? 'text-success' : diffPercent === 0 ? 'text-dark-400' : 'text-danger'
          }`}>
            {isWinning ? '↑' : diffPercent === 0 ? '-' : '↓'} {Math.abs(diffPercent)}%
          </div>
          <span className="text-xs text-dark-500 font-medium">vs prior baseline</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
