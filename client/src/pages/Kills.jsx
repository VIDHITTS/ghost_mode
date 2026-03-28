import { motion } from 'framer-motion';
import { useGhostData } from '../lib/api';

const fade = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } };
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const Kills = () => {
  const { data, loading } = useGhostData(30);

  if (loading) {
    return (
      <div className="h-40 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  const kills = data?.kills?.list || [];

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6 pb-12">
      <motion.div variants={fade} className="flex items-end justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ghost Kills</h1>
          <p className="text-sm text-slate-500 mt-0.5">Metrics where you've surpassed your 30-day baseline.</p>
        </div>
        <div className="px-4 py-2 bg-blue-600 rounded-lg shadow-sm">
          <span className="text-lg font-bold text-white">{kills.length}</span>
          <span className="text-xs text-blue-200 ml-1.5 uppercase tracking-wide">kills</span>
        </div>
      </motion.div>

      {kills.length === 0 ? (
        <motion.div variants={fade} className="card p-12 text-center">
          <div className="text-3xl mb-3">👻</div>
          <p className="text-slate-500 text-sm">No metrics exceed the baseline yet. Keep going.</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {kills.map((kill) => {
            const diff = kill.ghost > 0 ? (((kill.you - kill.ghost) / kill.ghost) * 100).toFixed(0) : '100';
            return (
              <motion.div key={kill.metric} variants={fade} className="card p-5 hover:shadow-card-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{kill.icon}</span>
                    <span className="text-sm font-semibold text-slate-800">{kill.metric}</span>
                  </div>
                  <span className="badge badge-green">+{diff}%</span>
                </div>
                <div className="flex justify-between items-end pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Ghost</div>
                    <div className="font-mono text-slate-500 text-sm">{kill.ghost}</div>
                  </div>
                  <svg className="w-4 h-4 text-blue-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  <div className="text-right">
                    <div className="text-[10px] text-blue-600 uppercase font-semibold mb-1">You</div>
                    <div className="font-mono font-bold text-lg text-slate-900">{kill.you}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default Kills;
