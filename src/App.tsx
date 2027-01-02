import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

import { Navbar } from './components/Navbar';
import { ParticleBackground } from './components/ParticleBackground';
import { SeaFooter } from './components/SeaFooter';
import { ScrollControls } from './components/ScrollControls';
import { SplashLoader } from './components/SplashLoader';

import { HomePage } from './pages/HomePage';
const PythonDsaPage = React.lazy(() => import('./pages/PythonDsaPage').then(module => ({ default: module.PythonDsaPage })));
const UpdatesPage = React.lazy(() => import('./pages/UpdatesPage').then(module => ({ default: module.UpdatesPage })));
const BuyProjectsPage = React.lazy(() => import('./pages/BuyProjectsPage').then(module => ({ default: module.BuyProjectsPage })));
const ProjectPage = React.lazy(() => import('./pages/ProjectPage').then(module => ({ default: module.ProjectPage })));
const AllWorkPage = React.lazy(() => import('./pages/AllWorkPage').then(module => ({ default: module.AllWorkPage })));
const AdminPage = React.lazy(() => import('./pages/AdminPage').then(module => ({ default: module.AdminPage })));
const ResumePage = React.lazy(() => import('./pages/ResumePage').then(module => ({ default: module.ResumePage })));
const CertificationsPage = React.lazy(() => import('./pages/CertificationsPage').then(module => ({ default: module.CertificationsPage })));
const ContactPage = React.lazy(() => import('./pages/ContactPage').then(module => ({ default: module.ContactPage })));

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash === '#moonlight' || hash === '#ocean') {
      const ocean = document.getElementById('ocean');
      const align = () => ocean?.scrollIntoView({ behavior: 'instant' });
      // Keep the anchor in view while lazy pages above the ocean finish layout.
      const observer = new ResizeObserver(align);
      observer.observe(document.body);
      const stop = () => observer.disconnect();
      const timer = setTimeout(stop, 5000);
      window.addEventListener('wheel', stop, { once: true });
      window.addEventListener('touchstart', stop, { once: true });
      align();
      return () => {
        clearTimeout(timer);
        stop();
        window.removeEventListener('wheel', stop);
        window.removeEventListener('touchstart', stop);
      };
    }
    // Ensure every page transition resets scroll position to top
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, hash]);

  return null;
};

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="page-fade-in"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// ─── Music widget with volume & playlist integration ─────────────────────────
import { audioManager } from './lib/audioManager';

const MusicWidget: React.FC = () => {
  const [audioState, setAudioState] = useState(audioManager.getState());
  const [hasPlayed, setHasPlayed] = useState(audioState.isPlaying);
  const [showVolume, setShowVolume] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    return audioManager.subscribe(() => {
      const state = audioManager.getState();
      if (state.isPlaying) setHasPlayed(true);
      setAudioState(state);
    });
  }, []);

  const { isPlaying, currentTrack, volume, isSeaViewActive } = audioState;

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setIsHidden(height > 0 && scrollY >= height - 250);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const setYtVolume = (v: number) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'setVolume', args: [v] }),
        '*'
      );
    } catch { /* cross-origin, harmless */ }
  };

  // Control YouTube player play/pause state dynamically without unmounting
  useEffect(() => {
    try {
      if (!isPlaying) {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
      } else {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
        if (isSeaViewActive) {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'mute', args: [] }),
            '*'
          );
        } else {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
            '*'
          );
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'setVolume', args: [volume] }),
            '*'
          );
        }
      }
    } catch { /* cross-origin, harmless */ }
  }, [isPlaying, isSeaViewActive, volume]);

  return (
    <div
      className={`fixed bottom-3 left-3 sm:bottom-6 sm:left-6 z-[45] flex items-center gap-2 max-w-[calc(100vw-2rem)] transition-all duration-500 ${
        isHidden ? 'opacity-0 translate-y-10 pointer-events-none' : 'opacity-100'
      }`}
    >
      <button
        onClick={() => audioManager.togglePlay()}
        className="glass-pill flex items-center gap-2 rounded-full px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs font-bold font-orbitron tracking-wider uppercase text-primary border-primary/30 hover:border-primary hover:shadow-[0_0_15px_rgba(255,115,0,0.3)] transition-all shrink-0 active:scale-95"
        title="Toggle Music Playback"
      >
        {!isPlaying || isSeaViewActive ? (
          <>
            <VolumeX size={14} className="text-secondary animate-pulse" />
            <span className="text-[11px] sm:text-xs">Muted</span>
          </>
        ) : (
          <>
            <Volume2 size={14} className="text-primary animate-bounce" />
            <span className="text-gradient text-[11px] sm:text-xs truncate max-w-[100px] sm:max-w-[160px]">
              {currentTrack.title}
            </span>
          </>
        )}
      </button>

      {/* Volume button to expand slider cleanly on mobile & desktop */}
      <button
        onClick={() => setShowVolume(!showVolume)}
        className="glass-pill p-2 sm:p-2.5 rounded-full text-slate-300 hover:text-primary border-white/15 transition-colors shrink-0 active:scale-95"
        title="Adjust Volume"
      >
        <Volume2 size={14} />
      </button>

      {/* Volume slider — shows when expanded */}
      {showVolume && (
        <div className="glass-pill flex items-center gap-2 rounded-full px-3 py-1.5 border-white/15 shadow-xl">
          <span className="text-[10px] font-mono text-slate-400 w-6 text-right">{volume}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => audioManager.setVolume(Number(e.target.value))}
            className="w-16 sm:w-20 accent-primary cursor-pointer"
            title="Music Volume"
          />
        </div>
      )}

      {/* Hidden YouTube audio player - Kept mounted to preserve playback position seamlessly */}
      {hasPlayed && <iframe
        ref={iframeRef}
        key={currentTrack.youtubeId}
        src={`https://www.youtube.com/embed/${currentTrack.youtubeId}?enablejsapi=1&autoplay=1&loop=1&playlist=${currentTrack.youtubeId}`}
        allow="autoplay"
        className="hidden w-0 h-0 absolute pointer-events-none"
        title="Background Music Player"
        frameBorder="0"
        onLoad={() => setTimeout(() => setYtVolume(volume), 1500)}
      />}
    </div>
  );
};

import { CommandPalette } from './components/CommandPalette';
import { CyberTerminalModal } from './components/CyberTerminalModal';
import { SuggestionModal } from './components/SuggestionModal';
import { SecurityShield } from './components/SecurityShield';

const AppContent: React.FC = () => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  useEffect(() => {
    // Pure AMOLED Dark Mode locked
    document.documentElement.dataset.theme = 'amoled';
    localStorage.setItem('portfolio-theme', 'amoled');
  }, []);

  return (
    <>
      <ScrollToTop />
      <SplashLoader />
      <ParticleBackground />
      <Navbar onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} onOpenTerminal={() => setIsTerminalOpen(true)} />
      <main className="min-h-screen z-10 relative">
        <PageTransition>
          <React.Suspense fallback={<div role="status" className="pt-32 text-center">Loading…</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="/updates" element={<UpdatesPage />} />
              <Route path="/buy-projects" element={<BuyProjectsPage />} />
              <Route path="/python-dsa" element={<PythonDsaPage />} />
              <Route path="/projects/:id" element={<ProjectPage />} />
              <Route path="/all-work" element={<AllWorkPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/certifications" element={<CertificationsPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Routes>
          </React.Suspense>
        </PageTransition>
      </main>
      <div className="relative z-20 flex items-center justify-center gap-6 border-t border-white/10 bg-black py-6">
        <SuggestionModal />
        <a href="#ocean" className="text-sm font-medium text-primary hover:underline">Explore ocean ↓</a>
      </div>
      <SeaFooter />
      <ScrollControls />
      <MusicWidget />
      <SecurityShield />

      {/* Cyber Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onOpen={() => setIsCommandPaletteOpen(true)}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpenTerminal={() => setIsTerminalOpen(true)}
      />

      {/* Cyber Interactive Terminal CLI Modal */}
      <CyberTerminalModal
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
      />
    </>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
