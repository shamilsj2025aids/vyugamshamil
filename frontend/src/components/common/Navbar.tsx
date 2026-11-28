import React, { useEffect, useState } from 'react';
import { Menu, X, Check, User, LogOut, ArrowRight } from '@/components/ui/google-material-icons';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { useAuth } from '../../context/AuthContext';
import { VariableFontHover } from '@/components/ui/variable-font-hover';
import { REGISTRATION_DEADLINE } from './CountdownTimer';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
}

function getTimeLeft() {
  const rem = Math.max(0, Math.floor((REGISTRATION_DEADLINE - Date.now()) / 1000));
  const d = Math.floor(rem / 86400);
  const h = Math.floor((rem % 86400) / 3600);
  const m = Math.floor((rem % 3600) / 60);
  const s = rem % 60;
  return {
    d: String(d).padStart(2, '0'),
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0'),
    hasDays: d > 0,
  };
}

interface DynamicIslandContentProps {
  islandHovered: boolean;
  isAuthenticated: boolean;
  userName: string | null;
  onOpenPortal: () => void;
  onRegister: () => void;
}

const DynamicIslandContent: React.FC<DynamicIslandContentProps> = ({
  islandHovered,
  isAuthenticated,
  userName,
  onOpenPortal,
  onRegister,
}) => {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const id = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div layout="position" className="px-4 py-2 flex flex-col items-center">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center font-mono text-xs sm:text-sm font-bold tracking-wider tabular-nums text-white whitespace-nowrap">
          {timeLeft.hasDays && (
            <>
              <NumberFlow value={Number(timeLeft.d)} format={{ minimumIntegerDigits: 2 }} />
              <span className="mr-1">d</span>
            </>
          )}
          <NumberFlow value={Number(timeLeft.h)} format={{ minimumIntegerDigits: 2 }} />
          <span>:</span>
          <NumberFlow value={Number(timeLeft.m)} format={{ minimumIntegerDigits: 2 }} />
          <span>:</span>
          <NumberFlow value={Number(timeLeft.s)} format={{ minimumIntegerDigits: 2 }} />
        </span>

        <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

        <span
          className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${
            isAuthenticated
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
              : 'bg-rose-500/20 text-rose-400 border border-rose-400/40'
          }`}
          title={isAuthenticated ? 'Registered' : 'Not Registered'}
        >
          {isAuthenticated ? (
            <Check className="w-3 h-3 stroke-[3]" />
          ) : (
            <X className="w-3 h-3 stroke-[3]" />
          )}
        </span>
      </div>

      <AnimatePresence>
        {islandHovered && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0, y: -4 }}
            transition={{
              type: 'spring',
              stiffness: 320,
              damping: 34,
              mass: 0.75,
              opacity: { duration: 0.18, ease: 'easeOut' },
              y: { duration: 0.2, ease: 'easeOut' },
            }}
            className="w-64 space-y-3 overflow-hidden"
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-purple-200/80 font-semibold">
              <span>Deadline</span>
              <span className={isAuthenticated ? 'text-emerald-400' : 'text-rose-400'}>
                {isAuthenticated ? 'Registered' : 'Not Registered'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center py-1">
              {[
                { val: Number(timeLeft.d), lbl: 'DAYS' },
                { val: Number(timeLeft.h), lbl: 'HRS' },
                { val: Number(timeLeft.m), lbl: 'MIN' },
                { val: Number(timeLeft.s), lbl: 'SEC' },
              ].map((unit) => (
                <div key={unit.lbl}>
                  <div className="font-mono text-lg font-bold tabular-nums leading-none">
                    <NumberFlow value={unit.val} format={{ minimumIntegerDigits: 2 }} />
                  </div>
                  <div className="text-[8px] tracking-widest text-purple-200/60 mt-1">{unit.lbl}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pb-1">
              <span className="text-[11px] text-purple-100/80 truncate">
                {isAuthenticated && userName ? userName : 'Complete team registration'}
              </span>
              <button
                onClick={isAuthenticated ? onOpenPortal : onRegister}
                className="shrink-0 px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-500 text-[11px] font-bold text-white transition-colors cursor-pointer"
              >
                {isAuthenticated ? 'Portal →' : 'Register →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuthModal }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [islandHovered, setIslandHovered] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const hero = document.getElementById('home');
      if (!hero) {
        setPastHero(window.scrollY > 120);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setPastHero(rect.bottom <= 85);
    };
    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [activeTab]);

  const navTabs = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Vyugam AI' },
    { id: 'problems', label: 'Problem Statements' },
    { id: 'process', label: 'Timeline' },
    { id: 'faq', label: 'FAQs' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'student-portal', label: 'Team Portal' },
    ...(isAuthenticated && user?.role === 'admin'
      ? [{ id: 'admin-portal', label: 'Admin Panel' }]
      : []),
  ];

  const midIndex = Math.ceil(navTabs.length / 2);
  const leftTabs = navTabs.slice(0, midIndex);
  const rightTabs = navTabs.slice(midIndex);

  const renderNavButton = (tab: { id: string; label: string }) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        onClick={() => setActiveTab(tab.id)}
        className={`relative whitespace-nowrap px-1 py-2 text-xs tracking-wide transition-colors duration-200 cursor-pointer select-none ${
          isActive ? 'text-purple-950 font-bold' : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {isActive && (
          <motion.div
            layoutId="navbar-active-indicator"
            className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-purple-700"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
        <VariableFontHover
          label={tab.label}
          fromFontVariationSettings="'wght' 400"
          toFontVariationSettings="'wght' 700"
          staggerDuration={0.03}
          staggerFrom="center"
          className="relative z-10"
        />
      </button>
    );
  };

  const renderActions = () => (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {isAuthenticated && user ? (
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-800 select-none"
            title={`${user.name} (${user.role.toUpperCase()})`}
          >
            <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
              <User className="w-3 h-3 stroke-[2.5]" />
            </div>
            <div className="flex items-center gap-1 leading-none">
              <span className="hidden sm:inline text-slate-500 font-sans text-xs">Hello,</span>
              <span className="font-semibold text-purple-900 text-xs sm:text-sm max-w-[78px] sm:max-w-none truncate">
                {(() => {
                  const clean = user.name.replace(/\(.*?\)/g, '').trim();
                  const parts = clean.split(/\s+/);
                  if (parts.length > 1 && (parts[0].endsWith('.') || ['Dr', 'Prof', 'Mr', 'Ms', 'Mrs'].includes(parts[0]))) {
                    return parts[1];
                  }
                  return parts[0] || 'User';
                })()}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              const current = localStorage.getItem('vyugam_hero_border') !== 'false';
              const next = !current;
              localStorage.setItem('vyugam_hero_border', String(next));
              window.dispatchEvent(new CustomEvent('vyugam:toggle-hero-border', { detail: next }));
            }}
            className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full transition-colors cursor-pointer"
            title="Toggle Hero Border"
          >
            <span>Toggle Border</span>
          </button>

          <button
            onClick={() => onOpenAuthModal('login')}
            className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-purple-700 transition-colors cursor-pointer"
          >
            <span>Log In</span>
          </button>

          <button
            onClick={() => onOpenAuthModal('register')}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-800 hover:from-purple-800 hover:to-indigo-700 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[0_2px_12px_rgba(109,40,217,0.25)] hover:shadow-[0_4px_16px_rgba(109,40,217,0.35)] transition-all active:scale-95 cursor-pointer group"
          >
            <span>REGISTER</span>
            <span className="hidden sm:inline">TEAM</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="xl:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer transition-colors"
        aria-label="Toggle Menu"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
    </div>
  );

  const renderDynamicIsland = () => (
    <motion.div
      layout
      onMouseEnter={() => setIslandHovered(true)}
      onMouseLeave={() => setIslandHovered(false)}
      initial={{ opacity: 0, scale: 0.7, width: 0 }}
      animate={{
        opacity: 1,
        scale: 1,
        width: 'auto',
        borderRadius: islandHovered ? 24 : 9999,
      }}
      exit={{ opacity: 0, scale: 0.7, width: 0, borderRadius: 9999 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 28,
        mass: 0.8,
        borderRadius: { duration: 0.22, ease: 'easeInOut' },
        opacity: { duration: 0.18, ease: 'easeOut' },
      }}
      className="relative shrink-0 z-50 bg-[#180838] text-white border border-purple-400/35 shadow-[0_8px_28px_rgba(24,8,56,0.4)] cursor-pointer select-none overflow-hidden"
    >
      <DynamicIslandContent
        islandHovered={islandHovered}
        isAuthenticated={isAuthenticated}
        userName={user?.name ?? null}
        onOpenPortal={() => setActiveTab('student-portal')}
        onRegister={() => onOpenAuthModal('register')}
      />
    </motion.div>
  );

  return (
    <header
      className={`sticky top-0 z-50 w-full py-2.5 px-3 transition-colors duration-300 ${
        pastHero ? 'bg-transparent pointer-events-none' : 'bg-white/95 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto w-full max-w-[1440px] pointer-events-auto">
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className={`w-full flex justify-between ${
          pastHero
            ? 'items-center gap-2 sm:gap-3'
            : 'items-stretch gap-0 rounded-full bg-white/90 backdrop-blur-md border border-purple-200/70 shadow-lg shadow-purple-950/10'
        }`}
      >
        {/* Left Pill Half */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className={`flex-1 min-w-0 min-h-[54px] px-3 sm:px-5 py-2 flex items-center justify-between gap-3 ${
            pastHero
              ? 'rounded-full bg-white/90 backdrop-blur-md border border-purple-200/70 shadow-lg shadow-purple-950/10'
              : 'bg-transparent'
          }`}
        >
          <div
            className="flex items-center cursor-pointer select-none shrink-0 group"
            onClick={() => setActiveTab('home')}
          >
            <img
              src="/sece_logo/vyugam-logo.png"
              alt="Sri Eshwar Vyugam AI 2027"
              className="h-8 sm:h-10 w-auto object-contain shrink-0 group-hover:opacity-90 transition-opacity"
            />
          </div>

          <nav className="hidden xl:flex items-center justify-end gap-4">
            {leftTabs.map(renderNavButton)}
          </nav>
        </motion.div>

        {/* Center Dynamic Island (animates in/out smoothly when scrolling past hero) */}
        <AnimatePresence mode="popLayout">
          {pastHero && renderDynamicIsland()}
        </AnimatePresence>

        {/* Right Pill Half */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className={`flex-1 min-w-0 min-h-[54px] px-3 sm:px-5 py-2 flex items-center justify-end xl:justify-between gap-3 ${
            pastHero
              ? 'rounded-full bg-white/90 backdrop-blur-md border border-purple-200/70 shadow-lg shadow-purple-950/10'
              : 'bg-transparent'
          }`}
        >
          <nav className="hidden xl:flex items-center justify-start gap-4">
            {rightTabs.map(renderNavButton)}
          </nav>

          {renderActions()}
        </motion.div>
      </motion.div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden mt-2 rounded-2xl bg-white/95 backdrop-blur-md border border-purple-200/70 shadow-xl px-4 py-3 space-y-1">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-purple-50 text-purple-950 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}
      </div>
    </header>
  );
};
export default Navbar;
