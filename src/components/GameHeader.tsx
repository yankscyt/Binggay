import { Volume2, VolumeX, Maximize2, Minimize2, Tv, Keyboard, Sparkles, Sliders, Monitor, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface GameHeaderProps {
  calledCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onTriggerReset: () => void;
  screenMode: 'audience' | 'admin' | 'split';
  onChangeScreenMode: (mode: 'audience' | 'admin' | 'split') => void;
}

export default function GameHeader({
  calledCount,
  soundEnabled,
  onToggleSound,
  isFullscreen,
  onToggleFullscreen,
  onTriggerReset,
  screenMode,
  onChangeScreenMode,
}: GameHeaderProps) {
  return (
    <header className="w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-5 p-5 md:p-6 bg-slate-900/90 border border-slate-800/80 backdrop-blur-md rounded-3xl" id="game-header-bar">
      
      {/* 1. BINGGAY Live Pro brand titles - featuring beautiful high-contrast Pride rainbow text gradients */}
      <div className="flex items-center gap-3.5" id="header-title-block">
        <div className="w-11 h-11 bg-gradient-to-tr from-red-500 via-yellow-400 via-green-500 to-purple-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.5)] border border-white/20" id="header-logo-icon">
          <span className="text-3xl font-black text-white hover:rotate-12 transition-transform">🏳️‍🌈</span>
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tighter flex items-center gap-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 via-yellow-400 via-green-400 via-blue-400 via-indigo-400 to-purple-500 drop-shadow-[0_2px_12px_rgba(239,68,68,0.25)]">
              BINGGAY
            </span>
            <span className="text-xs bg-slate-800/90 text-pink-400 border border-pink-500/20 px-2 py-0.5 rounded-full font-black tracking-widest uppercase animate-pulse">
              LIVE PRO
            </span>
          </h1>
          <p className="text-[10px] text-slate-450 tracking-widest uppercase font-black flex items-center gap-1.5 mt-0.5">
            <span>Pride Month Celebration Display</span>
          </p>
        </div>
      </div>

      {/* 2. Interactive Window/Screen Mode Switcher - allows opening of admin/audience tabs */}
      <div className="flex flex-col items-center md:items-start gap-1 bg-slate-950/80 border border-slate-800/90 p-1.5 rounded-2xl" id="screen-mode-selector">
        <span className="text-[8.5px] font-black uppercase text-pink-400 tracking-wider px-2 block self-start">
          SELECT SCREEN WINDOW MODEL (REAL-TIME SYNC)
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onChangeScreenMode('split')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'split' 
                ? 'bg-slate-800 text-white border border-slate-700 shadow-md decoration-slice' 
                : 'text-slate-450 hover:text-slate-200 border border-transparent'
              }`}
            title="Split view containing both administrative controllers and spectator views"
          >
            <Layers className="h-3.5 w-3.5 text-pink-500" />
            <span>Split Screen</span>
          </button>

          <button
            onClick={() => onChangeScreenMode('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'admin' 
                ? 'bg-gradient-to-r from-pink-500/10 to-rose-500/10 text-pink-400 border border-pink-500/30 shadow-md' 
                : 'text-slate-450 hover:text-slate-200 border border-transparent'
              }`}
            title="Open/switch to Caller Laptop Remote Window"
          >
            <Sliders className="h-3.5 w-3.5 text-yellow-550" />
            <span>Admin Laptop Mode</span>
          </button>

          <button
            onClick={() => onChangeScreenMode('audience')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'audience' 
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 text-purple-400 border border-purple-500/30' 
                : 'text-slate-450 hover:text-slate-200 border border-transparent'
              }`}
            title="Open/switch to Audience Projector Big Screen"
          >
            <Monitor className="h-3.5 w-3.5 text-blue-500" />
            <span>Audience Projector</span>
          </button>
        </div>
      </div>

      {/* 3. Session Progress display */}
      <div className="flex items-center gap-3.5 bg-slate-950/40 p-2.5 rounded-2xl border border-slate-850" id="header-scoreboard-block">
        <div className="text-right flex flex-col items-end">
          <span className="text-[9px] uppercase tracking-widest text-slate-450 font-bold">Session Called</span>
          <div className="text-xl font-mono text-yellow-400 tracking-wider font-extrabold flex items-baseline gap-0.5">
            {calledCount} <span className="text-slate-550 text-xs font-medium">/ 75</span>
          </div>
        </div>
        
        {/* Progress gauge bar */}
        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden" id="header-progress-gauge">
          <motion.div
            className="h-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-500"
            initial={{ width: 0 }}
            animate={{ width: `${(calledCount / 75) * 100}%` }}
            transition={{ type: 'spring', damping: 20 }}
          />
        </div>
      </div>

      {/* 4. Panel Action Bar with Quick controls */}
      <div className="flex items-center flex-wrap gap-2" id="header-action-panel">
        
        {/* Volume toggler control */}
        <button
          onClick={onToggleSound}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 duration-155 outline-none
            ${soundEnabled 
              ? 'bg-yellow-400/10 hover:bg-yellow-450/20 text-yellow-400 border-yellow-500/20' 
              : 'bg-slate-800 hover:bg-slate-750 text-slate-400 border-slate-700'
            }
          `}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          id="toggle-sound-btn"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {/* Fullscreen control */}
        <button
          onClick={onToggleFullscreen}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 duration-155 outline-none
            ${isFullscreen 
              ? 'bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 border-pink-500/20' 
              : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
            }
          `}
          title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen Event Board (F)'}
          id="toggle-fullscreen-btn"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        {/* Game Show style Reset button */}
        <button
          onClick={onTriggerReset}
          className="px-4 py-2 border border-slate-700/80 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-red-950/20 hover:text-red-400 hover:border-red-500/30 transition-all bg-slate-905 cursor-pointer active:scale-95 outline-none"
          title="Reset board (R)"
          id="trigger-reset-btn"
        >
          Reset Game
        </button>

      </div>
    </header>
  );
}
