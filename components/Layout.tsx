import React from 'react';
import { motion } from 'framer-motion';
import { ViewState } from '../types';
import { Home, Music, BookOpen, User, AlertCircle } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onPanic: () => void;
}

const LEFT_ITEMS = [
  { id: 'HOME' as ViewState, icon: Home, label: 'Home' },
  { id: 'SOUNDS' as ViewState, icon: Music, label: 'Sounds' },
];
const RIGHT_ITEMS = [
  { id: 'TRAINING' as ViewState, icon: BookOpen, label: 'Training' },
  { id: 'PROFILE' as ViewState, icon: User, label: 'Profile' },
];

interface NavBtnProps {
  item: { id: ViewState; icon: React.ElementType; label: string };
  isActive: boolean;
  onClick: () => void;
}

const NavBtn: React.FC<NavBtnProps> = ({ item, isActive, onClick }) => {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl"
      style={{ minWidth: 62, padding: '6px 10px' }}
    >
      {isActive && (
        <motion.div
          layoutId="nav-pill"
          className="absolute inset-0 rounded-2xl"
          style={{ background: 'rgba(91,138,114,0.13)' }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        />
      )}
      <motion.div
        animate={{ scale: isActive ? 1.12 : 1, y: isActive ? -1 : 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
        className="relative z-10"
      >
        <Icon
          size={22}
          strokeWidth={isActive ? 2.5 : 1.8}
          style={{
            color: isActive ? '#5B8A72' : '#8899B4',
            fill: isActive ? 'rgba(91,138,114,0.18)' : 'none',
          }}
        />
      </motion.div>
      <motion.span
        animate={{ color: isActive ? '#5B8A72' : '#8899B4' }}
        className="text-[10px] font-semibold relative z-10"
        style={{ letterSpacing: '0.01em' }}
      >
        {item.label}
      </motion.span>
    </button>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, onPanic }) => {
  return (
    <div className="flex flex-col h-screen bg-neutral-bg max-w-md mx-auto shadow-2xl overflow-hidden border-x border-neutral-200">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="nav-glass px-2 pt-2 pb-safe z-50 relative" style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
        <div className="flex justify-between items-end">
          {/* Left items */}
          <div className="flex">
            {LEFT_ITEMS.map(item => (
              <NavBtn
                key={item.id}
                item={item}
                isActive={currentView === item.id}
                onClick={() => onNavigate(item.id)}
              />
            ))}
          </div>

          {/* Center SOS — raised above nav */}
          <div className="flex flex-col items-center" style={{ marginTop: -22, marginBottom: 4 }}>
            {/* Animated pulse rings */}
            <div className="absolute flex items-center justify-center" style={{ width: 56, height: 56 }}>
              <div
                className="sos-ring-1 absolute rounded-full border-2"
                style={{ width: 56, height: 56, borderColor: '#F39C12' }}
              />
              <div
                className="sos-ring-2 absolute rounded-full border-2"
                style={{ width: 56, height: 56, borderColor: '#F39C12' }}
              />
            </div>

            <motion.button
              onClick={() => { if (navigator.vibrate) navigator.vibrate([80, 40, 80]); onPanic(); }}
              aria-label="SOS Panic Mode"
              whileTap={{ scale: 0.90 }}
              whileHover={{ scale: 1.06 }}
              className="relative w-14 h-14 rounded-full flex items-center justify-center text-white z-10"
              style={{
                background: 'linear-gradient(145deg, #F5A623 0%, #E74C3C 100%)',
                boxShadow: '0 10px 30px rgba(231,76,60,0.45), 0 3px 10px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.28)',
                border: '3.5px solid #fff',
              }}
            >
              <AlertCircle size={23} strokeWidth={2.5} />
            </motion.button>
            <span className="text-[9px] font-extrabold mt-0.5 uppercase tracking-widest" style={{ color: '#E74C3C' }}>
              SOS
            </span>
          </div>

          {/* Right items */}
          <div className="flex">
            {RIGHT_ITEMS.map(item => (
              <NavBtn
                key={item.id}
                item={item}
                isActive={currentView === item.id}
                onClick={() => onNavigate(item.id)}
              />
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
};
