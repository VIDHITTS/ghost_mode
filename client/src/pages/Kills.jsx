import { motion } from 'framer-motion';
import { useGhostData } from '../lib/api';

const Kills = () => {
  const { data, loading } = useGhostData(30);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } }
  };

  if (loading) {
     return <div className="h-64 flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin"></div></div>;
  }

  const kills = data?.kills?.list || [];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-5xl mx-auto">
      <motion.div variants={{hidden: {y:20, opacity:0}, visible: {y:0, opacity:1}}} className="text-center mb-12 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-neon-cyan/20 blur-[80px] rounded-full -z-10"></div>
        <div className="text-6xl mb-4 animate-bounce">💀</div>
        <h1 className="text-5xl font-black text-white tracking-tight mb-3">
          Ghost <span className="text-neon-cyan">Kills</span>
        </h1>
        <p className="text-dark-300">
          The wall of fame. Every metric where you absolutely demolished your past self.
        </p>
      </motion.div>

      {kills.length === 0 ? (
        <div className="glass-panel p-16 text-center border-dark-800 bg-dark-900/40">
          <div className="text-4xl mb-4 opacity-50">👻</div>
          <h3 className="text-xl font-bold text-white mb-2">The Ghost Wins... For Now</h3>
          <p className="text-dark-400">Your past self is currently beating you in all metrics. Time to grind.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kills.map((kill, index) => {
            
            // Calculate over-performance multiple
            const multiplier = kill.ghost > 0 ? (kill.you / kill.ghost).toFixed(1) : "MAX";
            const diff = kill.you - kill.ghost;
            
            return (
              <motion.div 
                key={kill.metric} 
                variants={itemVariants} 
                className="group relative"
              >
                {/* Glow effect behind card */}
                <div className="absolute inset-0 bg-neon-cyan/20 blur-xl rounded-2xl group-hover:bg-neon-cyan/40 transition-colors duration-500 opacity-0 group-hover:opacity-100"></div>
                
                <div className="glass-panel p-6 relative bg-dark-900/80 border-dark-700 overflow-hidden z-10 hover:-translate-y-2 transition-transform duration-300 cursor-default">
                  
                  {/* Slash decoration */}
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-neon-cyan/10 rotate-45 transform origin-bottom-left group-hover:scale-150 transition-transform duration-700"></div>
                  
                  <div className="flex justify-between items-start mb-8 relative z-10">
                    <div className="text-3xl bg-dark-950 p-3 rounded-xl border border-dark-800 shadow-inner">
                      {kill.icon}
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-black tracking-widest text-dark-400 uppercase mb-1">Domination Level</div>
                      <div className="text-xl font-black font-mono text-neon-cyan italic">
                        {multiplier}x
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10">
                    <h3 className="text-lg font-bold text-white mb-4 tracking-wide">{kill.metric}</h3>
                    
                    <div className="flex justify-between items-end border-t border-dark-800/50 pt-4">
                      <div>
                        <div className="text-xs text-dark-500 uppercase tracking-widest font-bold mb-1">Past Self</div>
                        <div className="font-mono text-dark-400 line-through decoration-neon-pink/50 decoration-2">{kill.ghost}</div>
                      </div>
                      
                      <div className="text-dark-600 text-sm font-black mx-2 italic">&gt;&gt;</div>
                      
                      <div className="text-right text-neon-cyan">
                        <div className="text-xs text-neon-cyan/70 uppercase tracking-widest font-bold mb-1">You</div>
                        <div className="font-mono font-black text-xl drop-shadow-[0_0_8px_rgba(0,255,245,0.5)]">
                          {kill.you}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Decorative corner tag */}
                  <div className="absolute bottom-0 right-0 w-8 h-8 flex items-center justify-center">
                    <div className="absolute inset-0 bg-neon-cyan transform rotate-45 translate-x-4 translate-y-4"></div>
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
