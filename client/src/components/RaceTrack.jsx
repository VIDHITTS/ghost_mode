import { motion } from 'framer-motion';

const RaceTrack = ({ label, ghostValue, youValue, max, currentRank, ghostRank }) => {
  const safeMax = Math.max(ghostValue, youValue, max || 1);
  const ghostPercent = Math.min(100, Math.round((ghostValue / safeMax) * 100));
  const youPercent = Math.min(100, Math.round((youValue / safeMax) * 100));
  
  const isReverseMetric = label.toLowerCase().includes('rank');
  
  let isWinning = youValue > ghostValue;
  if (isReverseMetric) {
    if (youValue === 0) isWinning = false;
    else if (ghostValue === 0) isWinning = true;
    else isWinning = youValue < ghostValue;
  }
  
  const formatValue = (val) => {
    if (isReverseMetric && val === 0) return "Unranked";
    if (label.includes("XP")) return val.toLocaleString();
    return val;
  };

  return (
    <div className="mb-6 last:mb-0">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold text-dark-100 uppercase tracking-wide">
          {label}
        </h3>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${isWinning ? 'bg-success/10 text-success' : 'bg-dark-800 text-dark-400'}`}>
          {isWinning ? 'Leading' : 'Trailing'}
        </span>
      </div>
      
      <div className="relative">
        {/* Baseline / Historical line */}
        <div className="relative h-6 mb-3 flex items-center">
          <div className="absolute left-0 w-24 text-xs font-medium text-dark-400">Baseline</div>
          <div className="absolute left-24 right-0 h-2 bg-dark-800 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${ghostPercent}%` }}
               transition={{ duration: 1 }}
               className="h-full bg-dark-600 rounded-full"
             />
          </div>
          <motion.div 
            initial={{ left: '6rem' }}
            animate={{ left: `calc(6rem + (${ghostPercent}% * calc(100% - 6rem) / 100))` }}
            transition={{ duration: 1 }}
            className="absolute top-1/2 -translate-y-1/2 -ml-2 w-4 h-4 rounded-full bg-dark-400 border-2 border-dark-900 shadow-sm z-10"
          ></motion.div>
          <div className="absolute right-0 top-[120%] text-[10px] font-mono text-dark-400">
            {formatValue(ghostValue)}
          </div>
        </div>

        {/* Current / You line */}
        <div className="relative h-6 flex items-center">
          <div className="absolute left-0 w-24 text-xs font-bold text-white">Current</div>
          <div className="absolute left-24 right-0 h-3 bg-dark-800 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${youPercent}%` }}
               transition={{ duration: 1, delay: 0.2 }}
               className={`h-full rounded-full ${isWinning ? 'bg-primary-500' : 'bg-dark-500'}`}
             />
          </div>
          <motion.div 
            initial={{ left: '6rem' }}
            animate={{ left: `calc(6rem + (${youPercent}% * calc(100% - 6rem) / 100))` }}
            transition={{ duration: 1, delay: 0.2 }}
            className={`absolute top-1/2 -translate-y-1/2 -ml-2.5 w-5 h-5 rounded-full border-2 border-dark-900 shadow-sm z-10 ${isWinning ? 'bg-primary-400' : 'bg-dark-300'}`}
          ></motion.div>
          <div className="absolute right-0 top-[120%] text-[10px] font-mono text-dark-200">
            {formatValue(youValue)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RaceTrack;
