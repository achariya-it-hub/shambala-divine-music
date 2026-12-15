import React from 'react';
import { useMusic } from '../context/MusicContext';
import { Home, ListMusic, Podcast, Radio, Download, ShieldCheck, User } from 'lucide-react';

export const MobileNav = () => {
  const { currentView, setCurrentView, playlists, downloadedTrackIds, isAdminAuthenticated } = useMusic();

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'playlists', label: 'Playlists', icon: ListMusic, badge: playlists?.length || 23 },
    { id: 'podcasts', label: 'Podcasts', icon: Podcast },
    { id: 'live', label: 'Live', icon: Radio, badge: 'LIVE' },
    { 
      id: 'offline', 
      label: 'Library', 
      icon: Download, 
      badge: downloadedTrackIds.length > 0 ? downloadedTrackIds.length : null 
    },
    { id: 'profile', label: 'Profile', icon: User },
    ...(isAdminAuthenticated || currentView === 'admin' ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : [])
  ];

  return (
    <nav className="mobile-nav md:hidden fixed bottom-0 left-0 right-0 min-h-[62px] pb-[env(safe-area-inset-bottom)] flex items-center justify-around z-40 px-1 shadow-2xl border-t border-amber-500/25 backdrop-blur-xl">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-0.5 transition-all relative cursor-pointer ${
              isActive ? 'text-amber-400 font-extrabold' : 'text-slate-400 hover:text-amber-400'
            }`}
          >
            <div className="relative flex flex-col items-center">
              <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-amber-400' : 'text-slate-400'}`} />
              {item.badge && (
                <span className="absolute -top-1.5 -right-2.5 text-[8px] leading-none font-black px-1 py-0.5 bg-rose-600 text-white rounded-full shadow">
                  {item.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] tracking-tight mt-1 font-bold truncate max-w-full ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
              {item.label}
            </span>

            {/* Golden Active Indicator Line */}
            {isActive && (
              <span className="absolute bottom-0.5 w-5 h-1 rounded-full bg-amber-400 shadow-sm" />
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default MobileNav;
