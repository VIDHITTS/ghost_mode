import { motion } from 'framer-motion';

const RaceTrack = ({ label, ghostValue, youValue, max }) => {
  const safeMax = Math.max(ghostValue, youValue, max || 1);
  const ghostPct = Math.min(100, Math.round((ghostValue / safeMax) * 100));
  const youPct   = Math.min(100, Math.round((youValue   / safeMax) * 100));
  const isRank   = label.toLowerCase().includes('rank');
  const winning  = isRank
    ? (youValue > 0 && (ghostValue === 0 || youValue < ghostValue))
    : youValue > ghostValue;

  return (
    <div className="mb-5 last:mb-0">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${winning ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {winning ? 'Ahead' : 'Behind'}
        </span>
      </div>

      {/* Ghost bar */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xs text-slate-400 w-16 shrink-0">Ghost</span>
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }} animate={{ width: `${ghostPct}%` }} transition={{ duration: 0.8 }}
            className="h-full bg-slate-300 rounded-full"
          />
        </div>
        <span className="text-xs font-mono text-slate-400 w-10 text-right">{ghostValue}</span>
      </div>

      {/* You bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-700 w-16 shrink-0">You</span>
        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }} animate={{ width: `${youPct}%` }} transition={{ duration: 0.8, delay: 0.15 }}
            className={`h-full rounded-full ${winning ? 'bg-blue-600' : 'bg-slate-400'}`}
          />
        </div>
        <span className="text-xs font-mono font-bold text-slate-800 w-10 text-right">{youValue}</span>
      </div>
    </div>
  );
};

export default RaceTrack;
