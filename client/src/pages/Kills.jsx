import { motion } from 'framer-motion';
import { useGhostData } from '../lib/api';

const Kills = () => {
  const { data, loading } = useGhostData(30);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 10, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  if (loading) {
     return <div className="h-40 flex items-center justify-center"><div className="w-6 h-6 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></div></div>;
  }

  const kills = data?.kills?.list || [];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full">
      <motion.div variants={itemVariants} className="mb-6 border-b border-dark-800 pb-5 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-1">Baseline Exceeded</h1>
          <p className="text-dark-400 text-sm">Metrics where current performance has surpassed the historical checkpoint.</p>
        </div>
        <div className="px-3 py-1.5 bg-dark-800 rounded-md border border-dark-700">
          <span className="text-lg font-mono font-bold text-white">
             {kills.length} <span className="text-xs text-dark-400 uppercase tracking-widest">Total</span>
          </span>
        </div>
      </motion.div>

      {kills.length === 0 ? (
        <div className="glass-panel p-12 text-center bg-dark-900 border-dark-800">
          <p className="text-dark-400 text-sm">No metrics currently exceed the historical baseline.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {kills.map((kill) => {
            const diff = kill.ghost > 0 ? (((kill.you - kill.ghost) / kill.ghost) * 100).toFixed(0) : "100";
            
            return (
              <motion.div 
                key={kill.metric} 
                variants={itemVariants} 
                className="glass-panel p-5 bg-dark-900 hover:border-dark-600 transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-sm font-semibold text-dark-100 uppercase tracking-wide">{kill.metric}</span>
                  <div className="px-2 py-0.5 bg-success/10 text-success text-[10px] font-bold rounded">+{diff}%</div>
                </div>

                <div className="flex justify-between items-end pt-3 border-t border-dark-800">
                  <div>
                    <div className="text-[10px] text-dark-500 uppercase font-bold mb-1">Baseline</div>
                    <div className="font-mono text-dark-400">{kill.ghost}</div>
                  </div>
                  
                  <svg className="w-4 h-4 text-dark-600 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  
                  <div className="text-right">
                    <div className="text-[10px] text-primary-400 uppercase font-bold mb-1">Current</div>
                    <div className="font-mono font-bold text-lg text-white">
                      {kill.you}
                    </div>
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
