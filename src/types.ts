export type BingoLetter = 'B' | 'I' | 'N' | 'G' | 'O';
export type ScreenMode = 'audience' | 'admin' | 'split';

export interface BingoNumber {
  number: number;
  letter: BingoLetter;
  called: boolean;
  calledOrder?: number; // Tracks order to easily know the absolute "latest" or previous ones
}

export interface GameState {
  numbers: BingoNumber[];
  history: number[]; // List of called numbers order
  proposedNumber: number | null; // Staged by admin, waiting to be confirmed on audience screen
  soundEnabled: boolean;
  isFullscreen: boolean;
  showResetModal: boolean;
  screenMode: ScreenMode;
}
