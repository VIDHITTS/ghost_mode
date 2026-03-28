import { NavLink } from 'react-router-dom';

const Navbar = () => {
  const links = [
    { name: 'Overview', path: '/' },
    { name: 'Heatmap', path: '/heatmap' },
    { name: 'Forecaster', path: '/forecast' },
    { name: 'Kills', path: '/kills' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-dark-950/80 backdrop-blur-md border-b border-dark-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white shadow-glow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 13h6v8H3v-8zm8-10h6v18h-6V3zm8 6h6v12h-6V9z" fill="currentColor"/>
            </svg>
          </div>
          <div className="font-bold text-lg tracking-tight text-white">
            GhostMode
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-1">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `
                px-3 py-1.5 rounded-md text-sm font-medium transition-colors
                ${isActive ? 'bg-dark-800 text-white' : 'text-dark-400 hover:text-dark-100 hover:bg-dark-800/50'}
              `}
            >
              {link.name}
            </NavLink>
          ))}
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-dark-700 bg-dark-800 overflow-hidden flex items-center justify-center">
             <span className="text-xs text-dark-300">GM</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
