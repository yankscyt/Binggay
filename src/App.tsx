import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, HelpCircle, Info } from 'lucide-react';

import { BingoLetter, BingoNumber } from './types';
import { playMarkSound, playUnmarkSound, playResetSound, playTriggerWarningSound } from './audio';
import GameHeader from './components/GameHeader';
import BingoBoard from './components/BingoBoard';
import LatestCalled from './components/LatestCalled';
import ResetModal from './components/ResetModal';
import IntroScreen from './components/IntroScreen';

// Static utility to map numbers to B-I-N-G-O letters
function getLetterForNumber(num: number): BingoLetter {
  if (num >= 1 && num <= 15) return 'B';
  if (num >= 16 && num <= 30) return 'I';
  if (num >= 31 && num <= 45) return 'N';
  if (num >= 46 && num <= 60) return 'G';
  if (num >= 61 && num <= 75) return 'O';
  throw new Error(`Invalid bingo number: ${num}`);
}

// Generate the standard array of 1 to 75
function generateInitialNumbers(): BingoNumber[] {
  const arr: BingoNumber[] = [];
  for (let i = 1; i <= 75; i++) {
    arr.push({
      number: i,
      letter: getLetterForNumber(i),
      called: false,
    });
  }
  return arr;
}

export default function App() {
  // Screen and Multi-window configuration states
  const [screenMode, setScreenMode] = useState<'audience' | 'admin' | 'split'>(() => {
    const saved = localStorage.getItem('binggay_screen_mode');
    return (saved as 'audience' | 'admin' | 'split') || 'split';
  });

  const [history, setHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem('binggay_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [proposedNumber, setProposedNumber] = useState<number | null>(() => {
    const saved = localStorage.getItem('binggay_proposed');
    return saved && Number(saved) > 0 ? Number(saved) : null;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [isIntroActive, setIsIntroActive] = useState<boolean>(true);

  const containerRef = useRef<HTMLDivElement>(null);

  // Synchronize state changes to localStorage
  const updateHistory = (newHistory: number[]) => {
    setHistory(newHistory);
    localStorage.setItem('binggay_history', JSON.stringify(newHistory));
  };

  const updateProposed = (newProposed: number | null) => {
    setProposedNumber(newProposed);
    localStorage.setItem('binggay_proposed', newProposed !== null ? String(newProposed) : '');
  };

  const handleScreenModeChange = (mode: 'audience' | 'admin' | 'split') => {
    setScreenMode(mode);
    localStorage.setItem('binggay_screen_mode', mode);
  };

  // Synchronize localStorage mutations from sister tabs in real-time
  useEffect(() => {
    const handleSyncStorage = (e: StorageEvent) => {
      if (e.key === 'binggay_history') {
        const val = e.newValue;
        setHistory(val ? JSON.parse(val) : []);
      } else if (e.key === 'binggay_proposed') {
        const val = e.newValue;
        setProposedNumber(val && Number(val) > 0 ? Number(val) : null);
      } else if (e.key === 'binggay_screen_mode') {
        const val = e.newValue;
        if (val) setScreenMode(val as 'audience' | 'admin' | 'split');
      }
    };

    window.addEventListener('storage', handleSyncStorage);
    return () => {
      window.removeEventListener('storage', handleSyncStorage);
    };
  }, []);

  // Synchronize fullscreen state from document queries
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Keyboard shortcut registers: "R" to trigger Reset; "F" to toggle Fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        triggerReset();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showResetModal, soundEnabled]);

  // Compute bingo numbers list dynamically on the fly based on history array
  const numbers: BingoNumber[] = generateInitialNumbers().map((num) => ({
    ...num,
    called: history.includes(num.number),
  }));

  // Clicking a number on the grid toggles its staging/proposal or call state
  const handleNumberClick = (selectedNum: BingoNumber) => {
    const isCalled = history.includes(selectedNum.number);
    
    if (isCalled) {
      // Direct revoke (remove from history) on click to correct mistakes
      const updatedHistory = history.filter((val) => val !== selectedNum.number);
      updateHistory(updatedHistory);
      playUnmarkSound(soundEnabled);
      if (proposedNumber === selectedNum.number) {
        updateProposed(null);
      }
    } else {
      // Uncalled numbers clicking workflow:
      if (screenMode === 'audience') {
        // Fallback: If spectator window only is present, click immediately makes it officially called
        const updatedHistory = [...history, selectedNum.number];
        updateHistory(updatedHistory);
        updateProposed(null);
        playMarkSound(soundEnabled);
      } else {
        // Venue caller: sets the selected number as proposed (shown on audience left box!)
        if (proposedNumber === selectedNum.number) {
          updateProposed(null);
          playUnmarkSound(soundEnabled);
        } else {
          updateProposed(selectedNum.number);
          playMarkSound(soundEnabled);
        }
      }
    }
  };

  // Officially confirm and record the staged 'proposedNumber' as called
  const handleConfirmProposed = () => {
    if (proposedNumber !== null) {
      if (!history.includes(proposedNumber)) {
        const updatedHistory = [...history, proposedNumber];
        updateHistory(updatedHistory);
        playMarkSound(soundEnabled);
      }
      updateProposed(null);
    }
  };

  // Open reset confirmation view
  const triggerReset = () => {
    if (showResetModal) return;
    playTriggerWarningSound(soundEnabled);
    setShowResetModal(true);
  };

  // User confirmed reset values
  const confirmReset = () => {
    updateHistory([]);
    updateProposed(null);
    setShowResetModal(false);
    playResetSound(soundEnabled);
  };

  // User cancelled reset
  const cancelReset = () => {
    setShowResetModal(false);
  };

  // Request/exit browser Fullscreen API
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen(); // Safari
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen(); // Safari
        }
      }
    } catch (err) {
      console.error('Errors triggering browser fullscreen mode:', err);
    }
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };

  // Compute stats
  const calledCount = history.length;
  const latestNumberValue = history.length > 0 ? history[history.length - 1] : null;
  const latestCalledNumberObj = latestNumberValue
    ? numbers.find((n) => n.number === latestNumberValue) || null
    : null;

  return (
    <div
      ref={containerRef}
      className="min-h-screen relative overflow-x-hidden bg-slate-950 font-sans text-slate-100 flex flex-col justify-between selection:bg-pink-500 selection:text-white"
      id="app-root-container"
    >
      <AnimatePresence>
        {isIntroActive && (
          <IntroScreen
            onComplete={() => setIsIntroActive(false)}
            soundEnabled={soundEnabled}
          />
        )}
      </AnimatePresence>

      {/* Styled Pride Month Rainbow Aura Spotlights background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-red-900/15 blur-[130px] animate-pulse" style={{ animationDuration: '9s' }} />
        <div className="absolute top-[-5%] right-[-10%] w-[45%] h-[45%] max-w-[550px] rounded-full bg-yellow-900/10 blur-[110px] animate-pulse" style={{ animationDuration: '14s' }} />
        <div className="absolute bottom-[5%] left-[20%] w-[50%] h-[50%] max-w-[600px] rounded-full bg-green-905/10 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-purple-900/15 blur-[140px] animate-pulse" style={{ animationDuration: '11s' }} />
        
        {/* Diagonal Retro Grid Mesh Decorator */}
        <div 
          className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(to_right,#EC4899_1px,transparent_1px),linear-gradient(to_bottom,#8B5CF6_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]"
          id="retro-grid-decor"
        />
      </div>

      {/* Main Content Layout Container */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={!isIntroActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-10 flex-1 flex flex-col gap-5 p-4 md:p-6 lg:p-7 max-w-7xl w-full mx-auto justify-start"
        id="view-stack"
      >
        {/* Header Block with Scoreboard & Tools */}
        <GameHeader
          calledCount={calledCount}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onTriggerReset={triggerReset}
          screenMode={screenMode}
          onChangeScreenMode={handleScreenModeChange}
        />

        {/* Informational Guidance bar based on current Active role */}
        <div className="w-full bg-gradient-to-r from-pink-500/10 via-yellow-500/5 to-purple-600/10 border border-slate-800/80 rounded-2xl px-4 py-3 text-xs text-slate-300 flex items-center justify-between gap-3 shadow-sm" id="role-guidance-bar">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
            </span>
            <span className="font-bold uppercase tracking-wider text-pink-400">
              {screenMode === 'split' && 'Dual Screen Mode (Admin + Audience)'}
              {screenMode === 'admin' && 'Venue Host Remote (Laptop Mode)'}
              {screenMode === 'audience' && 'Live Audience Display (Projector Mode)'}
            </span>
          </div>
          <span className="text-slate-450 hidden sm:inline-block">
            {screenMode === 'split' && 'Tapping numbers on the board sets "Proposed Next", and clicking Proposed records it officially.'}
            {screenMode === 'admin' && 'Tapping numbers here instantly proposes them on any connected spectator tab! No manual syncing needed.'}
            {screenMode === 'audience' && 'Showing live game state. Ready for host commands.'}
          </span>
          <span className="text-[10px] text-yellow-450 font-black tracking-widest bg-slate-950 px-2.5 py-1 rounded border border-yellow-500/15">
            🏳️‍🌈 PRIDE 🏳️‍🌈
          </span>
        </div>

        {/* Conditionally style or render elements based on which screen the supervisor matches */}
        <main className="flex-1 flex flex-col justify-center" id="main-grid-frame">
          <BingoBoard
            numbers={numbers}
            latestCalledNumber={latestCalledNumberObj}
            proposedNumber={proposedNumber}
            onNumberClick={handleNumberClick}
          />
        </main>

        {/* Latest and History Displays */}
        <footer className="mt-1" id="footer-panel">
          <LatestCalled
            latestNumber={latestCalledNumberObj}
            proposedNumber={proposedNumber}
            history={history}
            numbers={numbers}
            onConfirmProposed={handleConfirmProposed}
            screenMode={screenMode}
          />
        </footer>
      </motion.div>

      {/* Compact operational credits and info footer */}
      {!isIntroActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full text-center py-2.5 text-[10px] text-slate-500 font-medium z-10 border-t border-slate-900 bg-slate-950/70 backdrop-blur-sm self-end"
          id="fine-print"
        >
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="flex items-center gap-1.5" id="help-hint-block">
              <Info className="h-3 w-3 text-pink-500" />
              <span>BINGGAY Live Event Stage Board • Real-time cross-window synchronization enabled automatically via LocalStorage.</span>
            </div>
            <div>
              Click <kbd className="bg-slate-900 px-1 py-0.5 rounded border border-slate-850 text-slate-400">F</kbd> for Fullscreen view.
            </div>
          </div>
        </motion.div>
      )}

      {/* Confirmation Reset Modal */}
      <AnimatePresence>
        {showResetModal && (
          <ResetModal
            isOpen={showResetModal}
            onConfirm={confirmReset}
            onCancel={cancelReset}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
