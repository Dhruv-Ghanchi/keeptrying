import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const Topbar = () => {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Extract initials for the avatar bubble
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-brand-surface border-b border-brand-border shrink-0 sticky top-0 z-20 transition-all duration-300 ease-premium">
      <div className="flex items-center">
        <h2 className="text-xl font-display font-semibold text-brand-primary">Dashboard</h2>
      </div>

      <div className="flex items-center gap-6 relative">
        <div 
          ref={profileRef}
          className="relative flex items-center gap-3 cursor-pointer group"
          onClick={() => setIsProfileOpen(!isProfileOpen)}
        >
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-semibold text-brand-primary group-hover:text-brand-accent transition-colors duration-300 ease-premium">
              {user?.full_name || user?.name || 'Traveler'}
            </span>
            <span className="text-xs text-brand-secondary">
              {user?.email || 'traveler@globetrotter.app'}
            </span>
          </div>
          
          <div className="w-10 h-10 rounded-full bg-brand-bg border border-brand-border flex items-center justify-center text-brand-primary font-medium shadow-sm transition-transform duration-300 ease-premium group-hover:scale-105">
            {user?.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt="Avatar" 
                className="w-full h-full rounded-full object-cover" 
              />
            ) : (
              getInitials(user?.full_name || user?.name)
            )}
          </div>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-14 right-0 w-64 card-premium p-1 z-50 flex flex-col"
              >
                <div className="px-4 py-3 border-b border-brand-border/50">
                  <p className="text-sm font-medium text-brand-primary truncate">{user?.full_name || user?.name || 'Traveler'}</p>
                  <p className="text-xs text-brand-secondary truncate">{user?.email || 'traveler@globetrotter.app'}</p>
                  
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-50 border border-green-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] font-semibold text-green-700 uppercase tracking-wider">Gateway Secure</span>
                  </div>
                </div>
                
                <div className="p-1">
                  <button 
                    onClick={() => {
                      setIsProfileOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-medium text-brand-secondary hover:text-brand-accent hover:bg-brand-accent/5 rounded-md transition-colors duration-200"
                  >
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
