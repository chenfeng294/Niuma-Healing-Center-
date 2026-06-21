import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Piece {
  id: number;
  currentPos: number;
  correctPos: number;
}

interface PuzzleSet {
  id: string;
  title: string;
  emoji: string;
  gradient: string;
  colorA: string;
  colorB: string;
  rows: number;
  cols: number;
}

const PUZZLES: PuzzleSet[] = [
  { id: 'sunset', title: '海边日落', emoji: '🌅', gradient: 'from-amber-200 via-orange-300 to-rose-400', colorA: '#fde68a', colorB: '#fb7185', rows: 3, cols: 3 },
  { id: 'mountain', title: '雪山远景', emoji: '🏔️', gradient: 'from-blue-100 via-sky-200 to-indigo-300', colorA: '#bfdbfe', colorB: '#6366f1', rows: 3, cols: 3 },
  { id: 'forest', title: '静谧森林', emoji: '🌲', gradient: 'from-emerald-100 via-teal-200 to-green-400', colorA: '#a7f3d0', colorB: '#10b981', rows: 3, cols: 3 },
  { id: 'ocean', title: '深海微波', emoji: '🌊', gradient: 'from-cyan-200 via-blue-300 to-indigo-400', colorA: '#a5f3fc', colorB: '#2563eb', rows: 3, cols: 3 },
];

function shufflePieces(rows: number, cols: number): Piece[] {
  const total = rows * cols;
  const positions = Array.from({ length: total }, (_, i) => i);
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  return positions.map((p, idx) => ({ id: idx, currentPos: p, correctPos: idx }));
}

export function PuzzleGame() {
  const navigate = useNavigate();
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = PUZZLES[puzzleIdx];
  const [pieces, setPieces] = useState<Piece[]>(() => shufflePieces(puzzle.rows, puzzle.cols));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setPieces(shufflePieces(puzzle.rows, puzzle.cols));
    setSelected(null);
    setMoves(0);
  }, [puzzleIdx, puzzle.rows, puzzle.cols]);

  const isSolved = pieces.every(p => p.currentPos === p.correctPos);
  const { rows, cols } = puzzle;

  const handlePieceClick = (id: number) => {
    if (isSolved) return;
    if (selected === null) {
      setSelected(id);
      return;
    }
    if (selected === id) {
      setSelected(null);
      return;
    }
    setPieces(prev => {
      const a = prev.find(p => p.id === selected)!;
      const b = prev.find(p => p.id === id)!;
      return prev.map(p => {
        if (p.id === selected) return { ...p, currentPos: b.currentPos };
        if (p.id === id) return { ...p, currentPos: a.currentPos };
        return p;
      });
    });
    setSelected(null);
    setMoves(m => m + 1);
  };

  const resetPuzzle = () => {
    setPieces(shufflePieces(puzzle.rows, puzzle.cols));
    setSelected(null);
    setMoves(0);
  };

  // helper to determine background color of a piece based on id
  const pieceColor = (id: number) => {
    const row = Math.floor(id / cols);
    const col = id % cols;
    const mix = (row + col) / (rows + cols - 2);
    // interpolate between colorA and colorB
    const a = puzzle.colorA;
    const b = puzzle.colorB;
    const ar = parseInt(a.slice(1, 3), 16);
    const ag = parseInt(a.slice(3, 5), 16);
    const ab = parseInt(a.slice(5, 7), 16);
    const br = parseInt(b.slice(1, 3), 16);
    const bg = parseInt(b.slice(3, 5), 16);
    const bb = parseInt(b.slice(5, 7), 16);
    const r = Math.round(ar * (1 - mix) + br * mix);
    const g = Math.round(ag * (1 - mix) + bg * mix);
    const bl = Math.round(ab * (1 - mix) + bb * mix);
    return `rgb(${r}, ${g}, ${bl})`;
  };

  const emojis = [puzzle.emoji, '✨', '🌸', puzzle.emoji, '✨', '🌸', '🌙', '💫', '🌿', '🪷', '🌼', '☀️'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-purple-50/50 to-violet-100/40 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-violet-200/40 blur-2xl" />
        <div className="absolute bottom-28 right-8 w-40 h-40 rounded-full bg-indigo-200/40 blur-2xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-6 pt-8 pb-4 bg-white shadow-sm">
        <button
          onClick={() => navigate('/games')}
          className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-lg font-bold text-textPrimary">禅意拼图</h1>
          <p className="text-xs text-textSecondary">没有时间 · 没有胜负</p>
        </div>
        <span className="text-3xl">🧩</span>
      </header>

      {/* Puzzle selector */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {PUZZLES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setPuzzleIdx(i)}
              className={`flex-shrink-0 px-3 py-2 rounded-2xl text-xs font-medium transition-all ${
                i === puzzleIdx
                  ? 'bg-gradient-to-br from-violet-400 to-indigo-500 text-white shadow-lg shadow-violet-500/30'
                  : 'bg-white/70 text-textSecondary border border-white/80'
              }`}
            >
              <span className="mr-1">{p.emoji}</span>
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur rounded-2xl p-3 shadow-sm border border-white/80">
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">步数</p>
            <p className="text-xl font-bold text-violet-600 font-serif">{moves}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">进度</p>
            <p className="text-xl font-bold text-indigo-600 font-serif">
              {pieces.filter(p => p.currentPos === p.correctPos).length}/{rows * cols}
            </p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <button onClick={resetPuzzle} className="text-xs text-textSecondary hover:text-primary transition-colors">
              <span className="block text-lg">🔄</span>
              重排
            </button>
          </div>
        </div>
      </div>

      {/* Puzzle board */}
      <div className="relative z-10 px-4">
        <div className="relative mx-auto bg-white/60 backdrop-blur-sm rounded-3xl border-2 border-white/80 shadow-inner overflow-hidden p-4" style={{ maxWidth: '500px' }}>
          <div
            className="relative mx-auto rounded-2xl overflow-hidden"
            style={{
              aspectRatio: `${cols} / ${rows}`,
              width: '100%',
              maxWidth: `${cols * 120}px`,
            }}
          >
            {/* Soft background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${puzzle.gradient} opacity-20`} />

            {/* Grid */}
            <div
              className="relative"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
                width: '100%',
                height: '100%',
                gap: '3px',
                padding: '3px',
              }}
            >
              {Array.from({ length: rows * cols }).map((_, pos) => {
                const piece = pieces.find(p => p.currentPos === pos);
                const isCorrect = piece && piece.currentPos === piece.correctPos;
                const isSelected = piece && selected === piece.id;
                const bgColor = piece ? pieceColor(piece.id) : '#f3f4f6';
                return (
                  <motion.button
                    key={pos}
                    onClick={() => piece && handlePieceClick(piece.id)}
                    whileTap={{ scale: 0.95 }}
                    className={`relative rounded-xl transition-all overflow-hidden ${
                      isSelected
                        ? 'ring-4 ring-violet-400 ring-offset-2 shadow-lg scale-[1.03] z-10'
                        : isCorrect
                        ? 'ring-2 ring-emerald-300/50'
                        : 'hover:scale-[1.02] hover:shadow-md'
                    }`}
                    style={{ background: bgColor, aspectRatio: '1 / 1' }}
                    layout
                  >
                    <span className="flex items-center justify-center text-2xl md:text-3xl opacity-90 h-full w-full">
                      {piece !== undefined ? emojis[(piece.id * 3) % emojis.length] : ''}
                    </span>
                    <div className="absolute inset-0 border border-white/40 rounded-xl pointer-events-none" />
                    <div className="absolute top-1 left-1 w-3 h-2 rounded-full bg-white/60 pointer-events-none" />
                  </motion.button>
                );
              })}
            </div>

            {/* Solved overlay */}
            <AnimatePresence>
              {isSolved && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-white/85 backdrop-blur-sm rounded-2xl"
                >
                  <span className="text-6xl mb-3 animate-pulse">{puzzle.emoji}</span>
                  <h2 className="font-serif text-xl font-bold text-textPrimary mb-1">拼好了！</h2>
                  <p className="text-sm text-textSecondary mb-4">心里的碎片也完整了 · 共 {moves} 步</p>
                  <button
                    onClick={() => {
                      const nextIdx = (puzzleIdx + 1) % PUZZLES.length;
                      setPuzzleIdx(nextIdx);
                    }}
                    className="px-6 py-3 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 text-white font-bold shadow-lg shadow-violet-500/30"
                  >
                    下一个
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="relative z-10 px-6 mt-6 pb-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">
            点选两块 · 交换位置 · 慢慢来就好 🌙
          </p>
        </div>
      </div>
    </div>
  );
}
