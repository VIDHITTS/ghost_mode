import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
  const links = [
    { name: 'Race', path: '/', icon: '🏁' },
    { name: 'Heatmap', path: '/heatmap', icon: '🔥' },
    { name: 'Forecast', path: '/forecast', icon: '🔮' },
    { name: 'Kills', path: '/kills', icon: '💀' },
  ];

  return (
    <nav className="sticky top-0 z-50 py-4 px-6 mb-8 w-full border-b border-dark-800 bg-dark-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <motion.div 
            className="w-10 h-10 rounded-full bg-ghost-900 border border-ghost-500/50 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(99,102,241,0.5)]"
            animate={{ 
              y: [0, -4, 0],
              boxShadow: ['0 0 10px rgba(99,102,241,0.3)', '0 0 20px rgba(99,102,241,0.7)', '0 0 10px rgba(99,102,241,0.3)']
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            👻
          </motion.div>
          <div className="font-bold text-xl tracking-tight">
            <span className="text-white">Ghost</span>
            <span className="text-ghost-400">Mode</span>
          </div>
        </div>

        {/* Links */}
        <div className="flex gap-2 p-1 rounded-full bg-dark-900 border border-dark-800">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `
                relative px-5 py-2 rounded-full text-sm font-medium transition-all duration-300
                ${isActive ? 'text-white' : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'}
              `}
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-2 relative z-10">
                    <span>{link.icon}</span>
                    <span className="hidden sm:inline">{link.name}</span>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="navHeader"
                      className="absolute inset-0 bg-ghost-600 rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
        
        {/* User indicator */}
        <div className="hidden md:flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-medium text-dark-200">Player 1</div>
            <div className="text-xs text-neon-cyan/70 font-mono tracking-wider">ONLINE</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-dark-800 border-2 border-neon-cyan flex items-center justify-center">
            👤
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
