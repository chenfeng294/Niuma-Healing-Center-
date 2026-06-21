import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import quotesData from '../data/quotes.json';

interface QuoteVisual {
  bgFrom: string;
  bgTo: string;
  cardGradient: string;
  accent: string;
  emoji: string;
  illustration: string;
}

interface QuoteItem {
  id: string;
  content: string;
  mood: string;
  visualTheme: QuoteVisual;
}

// ===== SVG 示意图：每条语录有独特的治愈系小图案 =====

function Illustration({ type, accent }: { type: string; accent: string }) {
  const common = { width: 120, height: 120 };

  switch (type) {
    case 'sun':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <defs>
            <radialGradient id="sun-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fcd34d" />
            </radialGradient>
          </defs>
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="60"
              y1="60"
              x2={60 + 45 * Math.cos((i * 30 * Math.PI) / 180)}
              y2={60 + 45 * Math.sin((i * 30 * Math.PI) / 180)}
              stroke={accent}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.5"
            />
          ))}
          <circle cx="60" cy="60" r="25" fill="url(#sun-grad)" stroke={accent} strokeWidth="2" />
          <circle cx="52" cy="55" r="2" fill={accent} />
          <circle cx="68" cy="55" r="2" fill={accent} />
          <path d="M52 65 Q60 70 68 65" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg {...common} viewBox="0 0 120 120">
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <ellipse
              key={i}
              cx="60"
              cy="40"
              rx="15"
              ry="20"
              fill="#fda4af"
              opacity="0.7"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="12" fill="#fbbf24" />
          <circle cx="60" cy="60" r="6" fill="#f9a8d4" />
          <path d="M60 72 Q58 90 55 105 M60 72 Q62 90 65 105" stroke="#84cc16" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="55" cy="95" rx="6" ry="10" fill="#86efac" transform="rotate(-30 55 95)" />
          <ellipse cx="65" cy="95" rx="6" ry="10" fill="#86efac" transform="rotate(30 65 95)" />
        </svg>
      );
    case 'cloud':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <ellipse cx="45" cy="65" rx="25" ry="18" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />
          <ellipse cx="70" cy="55" rx="28" ry="20" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />
          <ellipse cx="85" cy="68" rx="20" ry="15" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />
          <ellipse cx="55" cy="75" rx="22" ry="14" fill="#f0f9ff" stroke="#7dd3fc" strokeWidth="1.5" />
          {[...Array(5)].map((_, i) => (
            <ellipse
              key={i}
              cx={30 + i * 15}
              cy={35 + (i % 2) * 8}
              rx="3"
              ry="2"
              fill="#bae6fd"
              opacity="0.6"
            />
          ))}
        </svg>
      );
    case 'moon':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <circle cx="70" cy="55" r="32" fill="#c7d2fe" stroke="#a5b4fc" strokeWidth="2" />
          <circle cx="55" cy="48" r="28" fill="#f5f3ff" />
          <circle cx="50" cy="40" r="3" fill="#ddd6fe" opacity="0.6" />
          <circle cx="65" cy="52" r="2" fill="#ddd6fe" opacity="0.6" />
          <circle cx="58" cy="62" r="2.5" fill="#ddd6fe" opacity="0.6" />
          {[...Array(15)].map((_, i) => (
            <circle
              key={i}
              cx={10 + (i * 17) % 100}
              cy={15 + ((i * 23) % 80)}
              r={1 + (i % 3) * 0.4}
              fill={accent}
              opacity="0.4"
            />
          ))}
        </svg>
      );
    case 'leaves':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <ellipse cx="50" cy="50" rx="18" ry="30" fill="#86efac" stroke="#4ade80" strokeWidth="1.5" transform="rotate(-30 50 50)" />
          <line x1="50" y1="25" x2="50" y2="75" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-30 50 50)" />
          <ellipse cx="75" cy="65" rx="15" ry="25" fill="#bbf7d0" stroke="#86efac" strokeWidth="1.5" transform="rotate(20 75 65)" />
          <line x1="75" y1="45" x2="75" y2="85" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" transform="rotate(20 75 65)" />
          <ellipse cx="60" cy="85" rx="12" ry="20" fill="#dcfce7" stroke="#86efac" strokeWidth="1.5" transform="rotate(10 60 85)" />
        </svg>
      );
    case 'breathe':
      return (
        <svg {...common} viewBox="0 0 120 120">
          {[40, 55, 70].map((r, i) => (
            <circle
              key={i}
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={accent}
              strokeWidth="2"
              opacity={0.6 - i * 0.15}
            />
          ))}
          <circle cx="60" cy="60" r="25" fill="#bfdbfe" opacity="0.4" />
          <circle cx="60" cy="60" r="15" fill="#93c5fd" opacity="0.6" />
          <circle cx="60" cy="60" r="8" fill={accent} opacity="0.8" />
        </svg>
      );
    case 'wave':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <path d="M10 60 Q25 45 40 60 T70 60 T100 60 T130 60" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.9" />
          <path d="M10 75 Q25 60 40 75 T70 75 T100 75 T130 75" stroke={accent} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M10 90 Q25 75 40 90 T70 90 T100 90 T130 90" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4" />
          <circle cx="90" cy="40" r="3" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1" />
          <circle cx="30" cy="35" r="2" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1" />
        </svg>
      );
    case 'sunflower':
      return (
        <svg {...common} viewBox="0 0 120 120">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <ellipse
              key={i}
              cx="60"
              cy="30"
              rx="10"
              ry="18"
              fill="#fde68a"
              stroke="#f59e0b"
              strokeWidth="1.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="18" fill="#92400e" />
          <circle cx="60" cy="60" r="12" fill="#78350f" />
          {[...Array(6)].map((_, i) => (
            <circle
              key={i}
              cx={60 + 8 * Math.cos((i * 60 * Math.PI) / 180)}
              cy={60 + 8 * Math.sin((i * 60 * Math.PI) / 180)}
              r="2"
              fill="#fbbf24"
            />
          ))}
          <line x1="60" y1="78" x2="60" y2="110" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="48" cy="95" rx="8" ry="4" fill="#86efac" transform="rotate(-30 48 95)" />
        </svg>
      );
    case 'plant':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <rect x="45" y="75" width="30" height="30" rx="4" fill="#a78bfa" />
          <rect x="42" y="72" width="36" height="6" rx="3" fill="#8b5cf6" />
          <ellipse cx="60" cy="60" rx="8" ry="18" fill="#86efac" stroke="#4ade80" strokeWidth="1.5" />
          <ellipse cx="45" cy="55" rx="7" ry="15" fill="#bbf7d0" stroke="#86efac" strokeWidth="1.5" transform="rotate(-45 45 55)" />
          <ellipse cx="75" cy="55" rx="7" ry="15" fill="#bbf7d0" stroke="#86efac" strokeWidth="1.5" transform="rotate(45 75 55)" />
          <ellipse cx="50" cy="40" rx="5" ry="12" fill="#dcfce7" stroke="#86efac" strokeWidth="1.5" transform="rotate(-60 50 40)" />
          <ellipse cx="70" cy="40" rx="5" ry="12" fill="#dcfce7" stroke="#86efac" strokeWidth="1.5" transform="rotate(60 70 40)" />
        </svg>
      );
    case 'earth':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="35" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="2" />
          <path d="M30 55 Q40 45 50 50 Q55 55 50 65 Q45 75 55 78" fill="#86efac" stroke="#4ade80" strokeWidth="1" />
          <ellipse cx="75" cy="65" rx="12" ry="8" fill="#86efac" stroke="#4ade80" strokeWidth="1" />
          <ellipse cx="70" cy="80" rx="8" ry="5" fill="#bbf7d0" stroke="#86efac" strokeWidth="1" />
          <circle cx="60" cy="60" r="35" fill="none" stroke="#60a5fa" strokeWidth="2" />
          <circle cx="55" cy="45" r="2" fill="#a7f3d0" opacity="0.8" />
          <circle cx="80" cy="55" r="1.5" fill="#a7f3d0" opacity="0.6" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <path
            d="M60 95 C25 70 20 45 35 35 C50 25 55 40 60 45 C65 40 70 25 85 35 C100 45 95 70 60 95 Z"
            fill="#fecaca"
            stroke={accent}
            strokeWidth="2"
          />
          <ellipse cx="45" cy="48" rx="5" ry="4" fill="#fee2e2" opacity="0.8" />
          <circle cx="60" cy="65" r="4" fill="#fca5a5" opacity="0.5" />
          {[...Array(8)].map((_, i) => (
            <circle
              key={i}
              cx={20 + (i * 11) % 80}
              cy={15 + ((i * 17) % 25)}
              r="2"
              fill="#fbcfe8"
              opacity="0.6"
            />
          ))}
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <ellipse cx="60" cy="55" rx="18" ry="35" fill="#fed7aa" stroke={accent} strokeWidth="2" transform="rotate(-20 60 55)" />
          <line x1="60" y1="25" x2="60" y2="85" stroke={accent} strokeWidth="1.5" strokeLinecap="round" transform="rotate(-20 60 55)" />
          <ellipse cx="80" cy="75" rx="12" ry="25" fill="#fef3c7" stroke={accent} strokeWidth="1.5" transform="rotate(35 80 75)" />
          <line x1="80" y1="55" x2="80" y2="95" stroke={accent} strokeWidth="1.2" strokeLinecap="round" transform="rotate(35 80 75)" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <path
            d="M60 20 L90 30 Q90 70 60 100 Q30 70 30 30 Z"
            fill="#e9d5ff"
            stroke={accent}
            strokeWidth="2.5"
          />
          <path
            d="M60 30 L80 37 Q80 65 60 85 Q40 65 40 37 Z"
            fill="#f3e8ff"
            stroke={accent}
            strokeWidth="1"
            opacity="0.8"
          />
          <line x1="48" y1="55" x2="58" y2="65" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <line x1="72" y1="50" x2="58" y2="65" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="28" r="4" fill="#faf5ff" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case 'sunset':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <rect x="10" y="10" width="100" height="100" rx="50" fill="none" />
          <circle cx="60" cy="70" r="25" fill="#fde68a" stroke={accent} strokeWidth="2" />
          <circle cx="60" cy="70" r="18" fill="#fed7aa" />
          <circle cx="60" cy="70" r="10" fill="#fdba74" opacity="0.8" />
          <path d="M10 85 L110 85 L110 110 L10 110 Z" fill="#fecaca" opacity="0.6" />
          {[...Array(8)].map((_, i) => (
            <circle
              key={i}
              cx={20 + (i * 10) % 80}
              cy={90 + (i * 3) % 15}
              r="1.5"
              fill="#f59e0b"
              opacity="0.5"
            />
          ))}
        </svg>
      );
    case 'shell':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <path d="M30 80 Q60 20 90 80" fill="#fef3c7" stroke={accent} strokeWidth="2" />
          {[40, 50, 60, 70, 80].map((x, i) => (
            <path
              key={i}
              d={`M60 30 Q${x} 55 ${x} 80`}
              stroke={accent}
              strokeWidth="1"
              fill="none"
              opacity={0.4 + i * 0.1}
            />
          ))}
          <circle cx="60" cy="75" r="4" fill="#fde68a" stroke={accent} strokeWidth="1" />
          <circle cx="60" cy="75" r="2" fill={accent} opacity="0.4" />
        </svg>
      );
    case 'star':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="35" fill="#e0e7ff" stroke={accent} strokeWidth="1.5" />
          <path
            d="M60 35 L65 52 L82 52 L68 63 L73 80 L60 70 L47 80 L52 63 L38 52 L55 52 Z"
            fill="#fef3c7"
            stroke={accent}
            strokeWidth="1.5"
          />
          {[...Array(12)].map((_, i) => (
            <circle
              key={i}
              cx={15 + (i * 23) % 90}
              cy={20 + ((i * 17) % 80)}
              r={1 + (i % 3) * 0.5}
              fill={accent}
              opacity="0.5"
            />
          ))}
        </svg>
      );
    case 'coffee':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <ellipse cx="55" cy="80" rx="30" ry="8" fill="#fed7aa" stroke={accent} strokeWidth="1.5" />
          <path d="M25 70 L25 95 Q25 105 35 105 L75 105 Q85 105 85 95 L85 70 Z" fill="#fed7aa" stroke={accent} strokeWidth="2" />
          <ellipse cx="55" cy="70" rx="30" ry="8" fill="#78350f" stroke="#92400e" strokeWidth="1.5" />
          <ellipse cx="55" cy="68" rx="22" ry="5" fill="#92400e" />
          <path d="M85 75 Q100 75 100 85 Q100 95 90 95" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M40 45 Q45 38 40 32" stroke="#d6d3d1" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M55 40 Q50 32 55 25" stroke="#d6d3d1" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M70 45 Q65 38 70 32" stroke="#d6d3d1" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'wind':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <path d="M20 40 Q40 35 60 40 Q80 45 100 40" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M15 55 Q40 48 65 55 Q90 62 110 55" stroke={accent} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M25 70 Q50 63 75 70 Q95 76 105 70" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M15 85 Q35 80 55 85 Q75 90 95 85" stroke={accent} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.4" />
          <circle cx="100" cy="35" r="3" fill="#bae6fd" stroke={accent} strokeWidth="1" />
        </svg>
      );
    case 'turtle':
      return (
        <svg {...common} viewBox="0 0 120 120">
          <ellipse cx="60" cy="65" rx="32" ry="22" fill="#bbf7d0" stroke={accent} strokeWidth="2" />
          <ellipse cx="60" cy="62" rx="25" ry="16" fill="#86efac" stroke={accent} strokeWidth="1.5" />
          <polygon points="50,55 55,65 45,65" fill="#4ade80" />
          <polygon points="60,50 65,60 55,60" fill="#4ade80" />
          <polygon points="70,55 75,65 65,65" fill="#4ade80" />
          <polygon points="52,68 57,78 47,78" fill="#4ade80" />
          <polygon points="68,68 73,78 63,78" fill="#4ade80" />
          <ellipse cx="35" cy="65" rx="10" ry="8" fill="#dcfce7" stroke={accent} strokeWidth="1.5" />
          <circle cx="32" cy="63" r="1.5" fill="#1f2937" />
          <line x1="25" y1="68" x2="28" y2="68" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="65" x2="28" y2="65" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...common} viewBox="0 0 120 120">
          {[
            { x: 60, y: 50, size: 1 },
            { x: 35, y: 35, size: 0.5 },
            { x: 85, y: 35, size: 0.6 },
            { x: 30, y: 70, size: 0.4 },
            { x: 90, y: 75, size: 0.5 },
            { x: 50, y: 90, size: 0.4 },
            { x: 75, y: 90, size: 0.35 },
          ].map((star, i) => (
            <g key={i} transform={`translate(${star.x}, ${star.y}) scale(${star.size})`}>
              <path
                d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5 Z"
                fill="#fce7f3"
                stroke={accent}
                strokeWidth="2"
              />
              <circle cx="0" cy="0" r="4" fill={accent} opacity="0.6" />
            </g>
          ))}
          {[...Array(10)].map((_, i) => (
            <circle
              key={i}
              cx={15 + (i * 17) % 90}
              cy={20 + ((i * 23) % 80)}
              r="1.5"
              fill={accent}
              opacity="0.4"
            />
          ))}
        </svg>
      );
    default:
      return (
        <svg {...common} viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="40" fill="#fef3c7" stroke={accent} strokeWidth="2" />
          <circle cx="60" cy="60" r="25" fill="#fde68a" />
          <text x="60" y="65" textAnchor="middle" fontSize="28" fill={accent}>
            {accent ? '✨' : '✨'}
          </text>
        </svg>
      );
  }
}

// ===== 主组件 =====

export function QuotePage() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);

  const quotes = quotesData as QuoteItem[];
  const quote = quotes[index];

  const next = () => {
    setIndex((i) => (i + 1) % quotes.length);
  };

  const prev = () => {
    setIndex((i) => (i - 1 + quotes.length) % quotes.length);
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${quote.visualTheme.bgFrom} ${quote.visualTheme.bgTo} relative overflow-hidden transition-all duration-700`}
    >
      {/* 装饰性背景光晕 */}
      <div
        className="absolute top-10 right-10 w-64 h-64 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ backgroundColor: quote.visualTheme.accent }}
      />
      <div
        className="absolute bottom-20 left-5 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: quote.visualTheme.accent }}
      />

      {/* 细小的装饰圆点散落在背景 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0.3, 0.5, 0.3], y: [0, -5, 0] }}
            transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.2 }}
            className="absolute rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 95}%`,
              width: `${4 + (i % 4) * 2}px`,
              height: `${4 + (i % 4) * 2}px`,
              backgroundColor: quote.visualTheme.accent,
              opacity: 0.2,
            }}
          />
        ))}
      </div>

      {/* 顶部导航 */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-6 pt-10 pb-4 bg-white shadow-sm">
        <button
          onClick={() => navigate('/')}
          className="p-3 bg-white/60 backdrop-blur rounded-2xl shadow-sm hover:bg-white/80 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke={quote.visualTheme.accent}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center">
          <h1 className="font-serif font-bold text-gray-800 text-lg">今日语录</h1>
          <p className="text-xs text-gray-500 mt-0.5">给自己 3 分钟的温柔</p>
        </div>
        <div className="p-3 bg-white/40 backdrop-blur rounded-2xl">
          <span className="text-sm font-serif text-gray-600">
            {index + 1} / {quotes.length}
          </span>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="relative z-10 px-6 py-8 flex-1">
        <div className="max-w-md mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={quote.id}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.95 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="relative"
            >
              {/* 主卡片 */}
              <div
                className={`relative bg-gradient-to-br ${quote.visualTheme.cardGradient} rounded-[2.5rem] p-8 shadow-2xl shadow-black/5 overflow-hidden border-2 border-white/50`}
              >
                {/* 装饰性角落图案 */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/30 -translate-y-16 translate-x-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/20 translate-y-12 -translate-x-12" />

                <div className="relative z-10">
                  {/* 示意图案区域 */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                    className="flex justify-center items-center mb-6"
                  >
                    <div className="relative">
                      {/* 外圈光晕 */}
                      <motion.div
                        animate={{
                          scale: [1, 1.05, 1],
                          opacity: [0.3, 0.5, 0.3],
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-full bg-white/50 blur-xl"
                      />
                      <div className="relative bg-white/70 backdrop-blur rounded-full p-4 shadow-lg border-2 border-white/80">
                        <Illustration
                          type={quote.visualTheme.illustration}
                          accent={quote.visualTheme.accent}
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* Emoji 大字 */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="text-center mb-4"
                  >
                    <span className="text-5xl">{quote.visualTheme.emoji}</span>
                  </motion.div>

                  {/* 语录内容 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="text-center mb-6"
                  >
                    <div className="relative inline-block mb-4">
                      <span
                        className="absolute -top-4 -left-6 text-6xl font-serif opacity-20"
                        style={{ color: quote.visualTheme.accent }}
                      >
                        "
                      </span>
                      <p
                        className="font-serif text-xl leading-relaxed text-gray-800 font-medium"
                        style={{ letterSpacing: '0.02em' }}
                      >
                        {quote.content}
                      </p>
                      <span
                        className="absolute -bottom-8 right-0 text-6xl font-serif opacity-20"
                        style={{ color: quote.visualTheme.accent }}
                      >
                        "
                      </span>
                    </div>
                  </motion.div>

                  {/* 情绪标签 + 作者 */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="flex items-center justify-center gap-2 mt-12 mb-2"
                  >
                    <span
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium bg-white/70 backdrop-blur border border-white/80"
                      style={{ color: quote.visualTheme.accent }}
                    >
                      {quote.visualTheme.emoji}
                      {quote.mood}
                    </span>
                  </motion.div>

                  {/* 底部装饰线 */}
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <div
                      className="w-12 h-0.5 rounded-full"
                      style={{ backgroundColor: quote.visualTheme.accent, opacity: 0.3 }}
                    />
                    <div
                      className="w-12 h-0.5 rounded-full"
                      style={{ backgroundColor: quote.visualTheme.accent, opacity: 0.3 }}
                    />
                  </div>
                </div>
              </div>

              {/* 卡片下方的小装饰 */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="flex justify-center items-center gap-3 mt-8"
              >
                <motion.button
                  onClick={prev}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                  className="w-14 h-14 rounded-full bg-white/70 backdrop-blur shadow-lg flex items-center justify-center border-2 border-white/80 transition-all hover:bg-white"
                >
                  <svg
                    className="w-5 h-5"
                    style={{ color: quote.visualTheme.accent }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </motion.button>

                <motion.button
                  onClick={next}
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.03 }}
                  className="px-8 py-4 rounded-full bg-white shadow-lg font-serif font-bold text-base border-2 border-white/80 transition-all hover:shadow-xl"
                  style={{ color: quote.visualTheme.accent }}
                >
                  下一条语录
                </motion.button>

                <motion.button
                  onClick={next}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                  className="w-14 h-14 rounded-full bg-white/70 backdrop-blur shadow-lg flex items-center justify-center border-2 border-white/80 transition-all hover:bg-white"
                >
                  <svg
                    className="w-5 h-5"
                    style={{ color: quote.visualTheme.accent }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 进度指示点 */}
      <div className="relative z-10 flex justify-center items-center gap-1.5 pb-6 px-6 overflow-x-auto">
        {quotes.map((q, i) => (
          <motion.button
            key={q.id}
            onClick={() => setIndex(i)}
            whileTap={{ scale: 0.9 }}
            className="flex-shrink-0 transition-all"
            style={{
              width: i === index ? '28px' : '8px',
              height: '8px',
              borderRadius: '9999px',
              backgroundColor: i === index ? quote.visualTheme.accent : '#ffffff',
              opacity: i === index ? 1 : 0.6,
              boxShadow: i === index ? `0 0 10px ${quote.visualTheme.accent}40` : 'none',
            }}
          />
        ))}
      </div>

      {/* 页脚留白 */}
      <div className="pb-8" />
    </div>
  );
}
