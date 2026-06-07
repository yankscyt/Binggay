import { motion } from 'motion/react';
import { BingoNumber, BingoLetter } from '../types';

interface BingoBoardProps {
  numbers: BingoNumber[];
  latestCalledNumber: BingoNumber | null;
  proposedNumber: number | null;
  onNumberClick: (num: BingoNumber) => void;
}

export default function BingoBoard({ 
  numbers, 
  latestCalledNumber, 
  proposedNumber, 
  onNumberClick 
}: BingoBoardProps) {
  const letters: BingoLetter[] = ['B', 'I', 'N', 'G', 'O'];

  // Vibrant Pride Month Rainbow spectrum column mappings
  const cardStyles: Record<BingoLetter, { bg: string; border: string; glow: string; text: string }> = {
    B: {
      bg: 'bg-gradient-to-r from-red-600 to-rose-600',
      border: 'border-red-400',
      glow: 'shadow-[0_6px_25px_rgba(239,68,68,0.4)]',
      text: 'text-white'
    },
    I: {
      bg: 'bg-gradient-to-r from-orange-500 to-amber-500',
      border: 'border-orange-400',
      glow: 'shadow-[0_6px_25px_rgba(249,115,22,0.4)]',
      text: 'text-white'
    },
    N: {
      bg: 'bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600',
      border: 'border-yellow-300',
      glow: 'shadow-[0_6px_25px_rgba(234,179,8,0.4)]',
      text: 'text-slate-950 font-black'
    },
    G: {
      bg: 'bg-gradient-to-r from-green-600 to-emerald-600',
      border: 'border-green-400',
      glow: 'shadow-[0_6px_25px_rgba(16,185,129,0.4)]',
      text: 'text-white'
    },
    O: {
      bg: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600',
      border: 'border-purple-400',
      glow: 'shadow-[0_6px_25px_rgba(139,92,246,0.5)]',
      text: 'text-white'
    },
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-5 gap-4" id="bingo-board-container">
      {letters.map((letter) => {
        // Filter numbers belonging to this letter group (15 per column)
        const letterNumbers = numbers.filter((num) => num.letter === letter);
        const style = cardStyles[letter];

        return (
          <div key={letter} className="flex flex-col gap-2.5" id={`bingo-column-${letter}`}>
            
            {/* Pride Palette Column Letter Header */}
            <div
              className={`h-14 font-display text-3.5xl font-black flex items-center justify-center rounded-2xl border-b-2 transition-all shadow-lg
                ${style.bg} ${style.border} ${style.glow} ${style.text}
              `}
              id={`letter-header-${letter}`}
            >
              <span className="tracking-widest uppercase">{letter}</span>
            </div>

            {/* Structured 3-column subgrid for the numbers */}
            <div
              className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900/60 rounded-2xl border border-slate-800/80 backdrop-blur-md"
              id={`grid-cell-container-${letter}`}
            >
              {letterNumbers.map((num) => {
                const isLatest = latestCalledNumber && latestCalledNumber.number === num.number;
                const isProposed = proposedNumber === num.number;

                return (
                  <motion.button
                    key={num.number}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onNumberClick(num)}
                    id={`num-card-${num.number}`}
                    className={`relative flex h-14 items-center justify-center rounded-xl font-display text-xl font-black transition-all cursor-pointer select-none border-2
                      ${
                        num.called
                          ? isLatest
                            ? 'bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-500 text-slate-950 border-white shadow-[0_0_20px_rgba(234,179,8,0.7)] scale-[1.05] ring-2 ring-yellow-450/70 z-10'
                            : 'bg-gradient-to-b from-amber-400 to-yellow-500 text-slate-950 border-yellow-300 shadow-[0_0_12px_rgba(234,179,8,0.45)]'
                          : isProposed
                            ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white border-white animate-pulse shadow-[0_0_18px_rgba(236,72,153,0.85)] scale-[1.03] z-10'
                            : 'bg-slate-850/60 hover:bg-slate-800 border-slate-705/85 text-slate-350 hover:text-white'
                      }
                    `}
                  >
                    {/* Live pinging indicator for active target */}
                    {isLatest && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-95"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-yellow-400"></span>
                      </span>
                    )}

                    {/* Pending star badge for proposed/staging card */}
                    {isProposed && !num.called && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-90"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
                      </span>
                    )}

                    {/* Styled numeric indicator */}
                    <span className="tracking-tight">{num.number}</span>
                  </motion.button>
                );
              })}
            </div>

          </div>
        );
      })}
    </div>
  );
}

