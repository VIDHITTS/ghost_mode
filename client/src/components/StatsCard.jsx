const StatsCard = ({ label, value, max, ghostValue, isRank }) => {
  let isWinning = value > ghostValue;
  if (isRank) {
    if (value === 0) isWinning = false;
    else if (ghostValue === 0) isWinning = true;
    else isWinning = value < ghostValue;
  }

  let diffPercent = 0;
  if (ghostValue > 0) {
    diffPercent = isRank
      ? Math.round(((ghostValue - value) / ghostValue) * 100)
      : Math.round(((value - ghostValue) / ghostValue) * 100);
  } else if (value > 0) {
    diffPercent = 100;
  }

  return (
    <div className="card p-5">
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">{label}</div>
      <div className="flex items-baseline gap-1.5 mb-2">
        <div className="text-2xl font-bold text-slate-900">
          {isRank && value === 0 ? '—' : value.toLocaleString()}
        </div>
        {max && <div className="text-slate-400 text-sm">/ {max}</div>}
      </div>
      {ghostValue !== undefined && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
          <span className={`text-xs font-semibold ${isWinning ? 'text-emerald-600' : diffPercent === 0 ? 'text-slate-400' : 'text-red-500'}`}>
            {isWinning ? '↑' : diffPercent === 0 ? '—' : '↓'} {Math.abs(diffPercent)}%
          </span>
          <span className="text-xs text-slate-400">vs baseline</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
