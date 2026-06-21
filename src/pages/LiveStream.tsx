import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// ========================================================
// 场景定义
// ========================================================
interface SceneDefinition {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  skyGradient: [string, string, string]; // 顶,中,底
  horizonColor: string;
  accentColor: string;
  particleKind:
    | 'rain'
    | 'snow'
    | 'firefly'
    | 'petal'
    | 'leaf'
    | 'bubble'
    | 'sparkle'
    | 'dust'
    | 'cloud'
    | 'none';
  waveEnabled: boolean;      // 海浪/水波纹
  cloudEnabled: boolean;      // 云层
  mountainEnabled: boolean;   // 山脉剪影
  treeEnabled: boolean;       // 树木剪影
  lightRayEnabled: boolean;   // 光线/丁达尔效应
  starEnabled: boolean;       // 星空
  auroraEnabled: boolean;     // 极光
}

const SCENES: SceneDefinition[] = [
  {
    id: 'ocean',
    title: '黄昏海岸',
    subtitle: '看层层海浪推向沙滩',
    prompt: 'slow ocean waves at golden hour, calm sea horizon, distant sails',
    skyGradient: ['#2d1b69', '#d97064', '#f7c59f'],
    horizonColor: '#3a2e5c',
    accentColor: '#f4a261',
    particleKind: 'cloud',
    waveEnabled: true,
    cloudEnabled: true,
    mountainEnabled: false,
    treeEnabled: false,
    lightRayEnabled: true,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'forest',
    title: '薄雾森林',
    subtitle: '阳光透过树木洒下',
    prompt: 'misty forest dawn, soft light rays through trees, green depth',
    skyGradient: ['#0f2a1e', '#2d5a3d', '#7fb069'],
    horizonColor: '#081812',
    accentColor: '#c9e4a3',
    particleKind: 'firefly',
    waveEnabled: false,
    cloudEnabled: false,
    mountainEnabled: false,
    treeEnabled: true,
    lightRayEnabled: true,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'rain',
    title: '雨夜窗边',
    subtitle: '雨点敲打窗户的节奏',
    prompt: 'rainy window pane at night, soft bokeh city lights, water drops',
    skyGradient: ['#0a0e27', '#1c2541', '#3a506b'],
    horizonColor: '#050814',
    accentColor: '#7fb3ff',
    particleKind: 'rain',
    waveEnabled: false,
    cloudEnabled: true,
    mountainEnabled: false,
    treeEnabled: false,
    lightRayEnabled: false,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'aurora',
    title: '极光之夜',
    subtitle: '绿色与紫色的光芒流动',
    prompt: 'aurora borealis over night sky, starry northern lights',
    skyGradient: ['#020814', '#0a1f3d', '#142d4a'],
    horizonColor: '#000000',
    accentColor: '#5ee7a7',
    particleKind: 'sparkle',
    waveEnabled: false,
    cloudEnabled: false,
    mountainEnabled: true,
    treeEnabled: false,
    lightRayEnabled: false,
    starEnabled: true,
    auroraEnabled: true,
  },
  {
    id: 'sakura',
    title: '樱花飘舞',
    subtitle: '粉色花瓣随风缓缓飘落',
    prompt: 'soft pink sakura petals floating, cherry blossoms in spring breeze',
    skyGradient: ['#5c3a4e', '#e8a3b8', '#fadadd'],
    horizonColor: '#3a2e4a',
    accentColor: '#ffa8c5',
    particleKind: 'petal',
    waveEnabled: false,
    cloudEnabled: true,
    mountainEnabled: false,
    treeEnabled: true,
    lightRayEnabled: true,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'fireplace',
    title: '壁炉火光',
    subtitle: '温暖跳动的橘黄色火焰',
    prompt: 'cozy fireplace warm orange glow, soft embers rising, wood logs',
    skyGradient: ['#1a0e0a', '#4a2414', '#8b3e1f'],
    horizonColor: '#0a0604',
    accentColor: '#ff9a3c',
    particleKind: 'sparkle',
    waveEnabled: false,
    cloudEnabled: false,
    mountainEnabled: false,
    treeEnabled: false,
    lightRayEnabled: false,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'starry',
    title: '银河星空',
    subtitle: '漫天星辰缓缓流转',
    prompt: 'milky way galaxy sky, deep cosmos with twinkling stars',
    skyGradient: ['#00040d', '#0a1435', '#131a3e'],
    horizonColor: '#000000',
    accentColor: '#9fb8ff',
    particleKind: 'dust',
    waveEnabled: false,
    cloudEnabled: false,
    mountainEnabled: true,
    treeEnabled: false,
    lightRayEnabled: false,
    starEnabled: true,
    auroraEnabled: false,
  },
  {
    id: 'snow',
    title: '冬日雪境',
    subtitle: '鹅毛大雪缓缓覆盖世界',
    prompt: 'snowy winter landscape, soft falling snowflakes, cold blue light',
    skyGradient: ['#2a3a4a', '#5a7a9c', '#a8c4dc'],
    horizonColor: '#1a2530',
    accentColor: '#ffffff',
    particleKind: 'snow',
    waveEnabled: false,
    cloudEnabled: true,
    mountainEnabled: true,
    treeEnabled: false,
    lightRayEnabled: false,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'autumn',
    title: '秋日枫林',
    subtitle: '金黄与红色的落叶',
    prompt: 'autumn forest, falling leaves in orange and red, warm afternoon light',
    skyGradient: ['#3a1f1a', '#d97642', '#f4c96b'],
    horizonColor: '#2a1510',
    accentColor: '#ffb347',
    particleKind: 'leaf',
    waveEnabled: false,
    cloudEnabled: false,
    mountainEnabled: false,
    treeEnabled: true,
    lightRayEnabled: true,
    starEnabled: false,
    auroraEnabled: false,
  },
  {
    id: 'hotspring',
    title: '山间温泉',
    subtitle: '袅袅白烟与蒸腾水汽',
    prompt: 'mountain hot spring, steam rising, warm water mist, twilight',
    skyGradient: ['#1a3a3a', '#3a8a8a', '#7fbfa0'],
    horizonColor: '#0a1a1a',
    accentColor: '#e8f4d8',
    particleKind: 'bubble',
    waveEnabled: true,
    cloudEnabled: false,
    mountainEnabled: true,
    treeEnabled: false,
    lightRayEnabled: true,
    starEnabled: false,
    auroraEnabled: false,
  },
];

// ========================================================
// 工具函数
// ========================================================

const seededRandom = (seed: number) => {
  const x = Math.sin(seed * 9973.13) * 43758.5453;
  return x - Math.floor(x);
};

// ========================================================
// 天空渐变层（CSS）
// ========================================================
const SkyLayer = memo(({ scene }: { scene: SceneDefinition; time: number }) => {
  const [c1, , c3] = scene.skyGradient;

  return (
    <div className="absolute inset-0" style={{ background: scene.skyGradient ? `linear-gradient(180deg, ${scene.skyGradient[0]} 0%, ${scene.skyGradient[1]} 50%, ${scene.skyGradient[2]} 100%)` : '#000' }}>
      <div
        className="absolute inset-0 animate-pulse"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${c1}44 50%, ${c3}33 100%)`,
          animationDuration: '12s',
          opacity: 0.6,
        }}
      />
    </div>
  );
});

// ========================================================
// 程序化云朵层 (SVG)
// ========================================================
const CloudLayer = memo(({ scene }: { scene: SceneDefinition; time: number }) => {
  if (!scene.cloudEnabled) return null;

  const clouds = [
    { y: 12, scale: 1.2, opacity: 0.3, color: '#ffffff', duration: 180 },
    { y: 22, scale: 0.8, opacity: 0.25, color: '#ffffff', duration: 240 },
    { y: 8, scale: 1.5, opacity: 0.2, color: '#ffffff', duration: 300 },
    { y: 32, scale: 0.6, opacity: 0.28, color: scene.accentColor, duration: 200 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {clouds.map((c, idx) => (
        <svg
          key={idx}
          className="absolute cloud-drift"
          style={{
            top: `${c.y}%`,
            width: `${25 * c.scale}%`,
            height: `${12 * c.scale}%`,
            opacity: c.opacity,
            filter: 'blur(18px)',
            animation: `cloudDrift${idx} ${c.duration}s linear infinite`,
            ['--startX' as string]: '-120%',
            ['--endX' as string]: '120%',
          }}
          viewBox="0 0 200 80"
          preserveAspectRatio="none"
        >
          <defs>
            <radialGradient id={`cloud${idx}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={scene.skyGradient[0]} stopOpacity="0.8" />
              <stop offset="60%" stopColor={c.color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={c.color} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="50" rx="45" ry="20" fill={`url(#cloud${idx})`} />
          <ellipse cx="110" cy="45" rx="50" ry="22" fill={`url(#cloud${idx})`} />
          <ellipse cx="160" cy="55" rx="35" ry="18" fill={`url(#cloud${idx})`} />
        </svg>
      ))}
      <style>
        {clouds
          .map(
            (_, i) =>
              `@keyframes cloudDrift${i} { from { transform: translateX(-120%); } to { transform: translateX(120%); } }`
          )
          .join('\n')}
      </style>
    </div>
  );
});

// ========================================================
// 山脉剪影 (SVG)
// ========================================================
const MountainLayer = memo(({ scene }: { scene: SceneDefinition; time: number }) => {
  if (!scene.mountainEnabled) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: '45%' }}>
      {/* 远山 */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 45" preserveAspectRatio="none">
        <defs>
          <linearGradient id="mountainFar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={scene.skyGradient[1]} stopOpacity="0.85" />
            <stop offset="100%" stopColor={scene.horizonColor} stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="mountainNear" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={scene.horizonColor} stopOpacity="1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="1" />
          </linearGradient>
        </defs>

        <path
          d="M0,45 L0,28 L5,22 L10,26 L15,18 L22,24 L28,15 L35,22 L42,12 L50,20 L58,10 L65,18 L72,8 L80,16 L88,12 L95,18 L100,14 L100,45 Z"
          fill="url(#mountainFar)"
          opacity="0.7"
        />
        <path
          d="M0,45 L0,35 L8,30 L15,34 L22,28 L30,32 L38,25 L46,30 L55,24 L62,30 L70,26 L80,30 L88,28 L95,32 L100,30 L100,45 Z"
          fill="url(#mountainNear)"
        />
      </svg>

      {/* 微妙的雾气 */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1/3"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${scene.horizonColor}55 100%)`,
          filter: 'blur(4px)',
        }}
      />
    </div>
  );
});

// ========================================================
// 树木剪影 (SVG)
// ========================================================
const TreeLayer = memo(({ scene }: { scene: SceneDefinition; time: number }) => {
  if (!scene.treeEnabled) return null;

  const trees = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      x: (i * 7.3 + 3) % 100,
      scale: 0.5 + ((i * 13) % 37) / 60,
      sway: 0.5 + ((i * 7) % 30) / 60,
      type: i % 3,
    }))
  ).current;

  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: '55%' }}>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 55" preserveAspectRatio="none">
        <defs>
          <linearGradient id="treeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={scene.horizonColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor="#000000" stopOpacity="1" />
          </linearGradient>
        </defs>
        {trees.map((t, i) => {
          const h = 22 * t.scale;
          const w = 4 * t.scale;
          return (
            <g
              key={i}
              transform={`translate(${t.x}, ${55 - h - 3})`}
              opacity={0.85}
              style={{
                transformOrigin: 'bottom center',
                animation: `treeSway${i} ${6 + (i % 5)}s ease-in-out infinite`,
              }}
            >
              {t.type === 0 && (
                <>
                  <rect x={-w / 2} y={h * 0.55} width={w * 0.4} height={h * 0.45} fill="url(#treeGrad)" />
                  <polygon
                    points={`0,0 ${-w * 1.5},${h * 0.7} ${w * 1.5},${h * 0.7}`}
                    fill="url(#treeGrad)"
                  />
                  <polygon
                    points={`0,${h * 0.25} ${-w * 1.2},${h * 0.85} ${w * 1.2},${h * 0.85}`}
                    fill="url(#treeGrad)"
                  />
                </>
              )}
              {t.type === 1 && (
                <>
                  <rect x={-w / 3} y={h * 0.65} width={w * 0.3} height={h * 0.35} fill="url(#treeGrad)" />
                  <ellipse cx="0" cy={h * 0.4} rx={w * 1.4} ry={h * 0.45} fill="url(#treeGrad)" />
                  <ellipse cx={-w * 0.8} cy={h * 0.55} rx={w * 1.1} ry={h * 0.35} fill="url(#treeGrad)" />
                  <ellipse cx={w * 0.8} cy={h * 0.55} rx={w * 1.1} ry={h * 0.35} fill="url(#treeGrad)" />
                </>
              )}
              {t.type === 2 && (
                <>
                  <rect x={-w / 3} y={h * 0.5} width={w * 0.3} height={h * 0.5} fill="url(#treeGrad)" />
                  <polygon
                    points={`0,${h * 0.05} ${-w},${h * 0.55} ${w},${h * 0.55}`}
                    fill="url(#treeGrad)"
                  />
                  <polygon
                    points={`0,${h * 0.25} ${-w * 0.8},${h * 0.7} ${w * 0.8},${h * 0.7}`}
                    fill="url(#treeGrad)"
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>
      <div
        className="absolute bottom-0 left-0 right-0 h-1/4"
        style={{
          background: `linear-gradient(180deg, transparent, ${scene.skyGradient[2]}55)`,
          filter: 'blur(3px)',
        }}
      />
      <style>
        {Array.from({ length: 18 })
          .map((_, i) => {
            const amount = 0.3 + (i % 5) * 0.15;
            return `@keyframes treeSway${i} { 0%,100% { transform: translate(${(i * 7.3 + 3) % 100}%, 0) rotate(0deg); } 50% { transform: translate(${(i * 7.3 + 3) % 100}%, 0) rotate(${amount}deg); } }`;
          })
          .join('\n')}
      </style>
    </div>
  );
});

// ========================================================
// 海浪 / 水面 (Canvas)
// ========================================================
const WaveCanvas = memo(
  ({ scene, width, height }: { scene: SceneDefinition; width: number; height: number; time: number }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
      if (!scene.waveEnabled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let startTime: number | null = null;

      const draw = (now: number) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // 水面底色渐变
        const horizonY = h * 0.48;
        const grad = ctx.createLinearGradient(0, horizonY, 0, h);
        grad.addColorStop(0, scene.skyGradient[1] + 'cc');
        grad.addColorStop(0.3, scene.horizonColor + 'ee');
        grad.addColorStop(1, scene.horizonColor);
        ctx.fillStyle = grad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        // 多条波浪线
        const waves = [
          { base: h * 0.52, amp: 8, freq: 0.008, speed: 0.015, alpha: 0.55, color: '#ffffff' },
          { base: h * 0.62, amp: 14, freq: 0.006, speed: 0.011, alpha: 0.35, color: '#ffffff' },
          { base: h * 0.74, amp: 22, freq: 0.005, speed: 0.008, alpha: 0.25, color: scene.accentColor },
          { base: h * 0.86, amp: 30, freq: 0.004, speed: 0.006, alpha: 0.15, color: '#ffffff' },
        ];

        for (const wave of waves) {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 4) {
            const y =
              wave.base +
              Math.sin(x * wave.freq + elapsed * wave.speed) * wave.amp +
              Math.sin(x * wave.freq * 0.5 + elapsed * wave.speed * 1.3) * wave.amp * 0.4;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = wave.color + Math.round(wave.alpha * 255).toString(16).padStart(2, '0');
          ctx.fill();

          // 高光
          ctx.beginPath();
          ctx.moveTo(0, wave.base + Math.sin(elapsed * wave.speed) * wave.amp);
          for (let x = 0; x <= w; x += 4) {
            const y =
              wave.base -
              1 +
              Math.sin(x * wave.freq + elapsed * wave.speed) * wave.amp +
              Math.sin(x * wave.freq * 0.5 + elapsed * wave.speed * 1.3) * wave.amp * 0.4;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(255,255,255,${wave.alpha * 0.4})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // 地平线
        const horizonGrad = ctx.createLinearGradient(0, horizonY - 20, 0, horizonY + 20);
        horizonGrad.addColorStop(0, 'transparent');
        horizonGrad.addColorStop(0.5, scene.accentColor + '33');
        horizonGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = horizonGrad;
        ctx.fillRect(0, horizonY - 20, w, 40);

        // 水面阳光反光条
        if (scene.lightRayEnabled || scene.id === 'ocean') {
          for (let i = 0; i < 12; i++) {
            const cx = w * (0.35 + 0.3 * Math.sin(elapsed * 0.002 + i)) + i * 10;
            const cy = horizonY + 20 + i * 18;
            const width = 80 + i * 20;
            ctx.fillStyle = `${scene.accentColor}${Math.round(40 / (i + 1)).toString(16).padStart(2, '0')}`;
            ctx.beginPath();
            ctx.ellipse(cx, cy, width, 2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        rafRef.current = requestAnimationFrame(draw);
      };

      rafRef.current = requestAnimationFrame(draw);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, [scene, width, height]);

    if (!scene.waveEnabled) return null;

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    );
  }
);

// ========================================================
// 粒子系统 (Canvas) - 雨/雪/萤火虫/花瓣/落叶/泡泡/星尘
// ========================================================
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  rot: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  wobble: number;
}

const ParticleCanvas = memo(
  ({ scene, width, height, time: _time }: { scene: SceneDefinition; width: number; height: number; time: number }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const initializedRef = useRef(false);

    useEffect(() => {
      if (scene.particleKind === 'none') return;
      particlesRef.current = [];
      initializedRef.current = false;

      const count =
        scene.particleKind === 'snow'
          ? 160
          : scene.particleKind === 'rain'
          ? 180
          : scene.particleKind === 'firefly'
          ? 50
          : scene.particleKind === 'petal'
          ? 45
          : scene.particleKind === 'leaf'
          ? 35
          : scene.particleKind === 'bubble'
          ? 30
          : scene.particleKind === 'sparkle'
          ? 80
          : scene.particleKind === 'dust'
          ? 100
          : scene.particleKind === 'cloud'
          ? 15
          : 0;

      for (let i = 0; i < count; i++) {
        particlesRef.current.push(spawnParticle(scene, width, height, true, i));
      }
      initializedRef.current = true;
    }, [scene, width, height]);

    useEffect(() => {
      if (scene.particleKind === 'none') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let lastTime = performance.now();

      const draw = (now: number) => {
        const dt = Math.min(50, now - lastTime);
        lastTime = now;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const particles = particlesRef.current;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // 更新
          switch (scene.particleKind) {
            case 'rain':
              p.x += p.vx * (dt / 16);
              p.y += p.vy * (dt / 16);
              if (p.y > canvas.height + 20 || p.x < -20) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
              }
              // 画雨线
              ctx.strokeStyle = `rgba(180,200,255,${p.opacity * 0.55})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x - p.vx * 0.8, p.y - p.vy * 0.8);
              ctx.stroke();
              break;

            case 'snow':
              p.x += (p.vx + Math.sin(now * 0.0005 + p.wobble) * 0.5) * (dt / 16);
              p.y += p.vy * (dt / 16);
              p.rot += p.rotSpeed * (dt / 16);
              if (p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
              }
              // 画雪花 - 软圆
              const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
              glow.addColorStop(0, `rgba(255,255,255,${p.opacity})`);
              glow.addColorStop(0.4, `rgba(220,235,255,${p.opacity * 0.4})`);
              glow.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
              ctx.fill();
              // 中心点
              ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 0.4, 0, Math.PI * 2);
              ctx.fill();
              break;

            case 'firefly':
              p.x += Math.sin(now * 0.001 + p.wobble) * 0.4 + p.vx * (dt / 16);
              p.y += Math.cos(now * 0.0013 + p.wobble) * 0.3 + p.vy * (dt / 16);
              p.life += dt;
              // 生命周期重置
              if (p.life > p.maxLife || p.y < -20 || p.y > canvas.height + 20) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              const pulse = 0.5 + 0.5 * Math.sin(p.life * 0.005);
              const alpha = Math.min(1, p.life / 500) * (1 - Math.min(1, (p.life - p.maxLife + 1500) / 1500));
              const fgrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 8);
              fgrad.addColorStop(0, `rgba(220,255,180,${alpha * pulse})`);
              fgrad.addColorStop(0.2, `rgba(180,240,140,${alpha * 0.6 * pulse})`);
              fgrad.addColorStop(1, 'rgba(100,200,80,0)');
              ctx.fillStyle = fgrad;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 8, 0, Math.PI * 2);
              ctx.fill();
              // 中心亮点
              ctx.fillStyle = `rgba(255,255,220,${alpha * pulse})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
              ctx.fill();
              break;

            case 'petal':
              p.x += (Math.sin(now * 0.0008 + p.wobble) * 0.8 + p.vx) * (dt / 16);
              p.y += p.vy * (dt / 16);
              p.rot += p.rotSpeed * (dt / 16);
              if (p.y > canvas.height + 30 || p.x < -30 || p.x > canvas.width + 30) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              // 画花瓣 - 椭圆
              const petalGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2);
              petalGrad.addColorStop(0, 'rgba(255,220,230,0.95)');
              petalGrad.addColorStop(0.6, 'rgba(255,170,195,0.75)');
              petalGrad.addColorStop(1, 'rgba(220,140,170,0.2)');
              ctx.fillStyle = petalGrad;
              ctx.beginPath();
              ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.7, 0, 0, Math.PI * 2);
              ctx.fill();
              // 中心纹路
              ctx.strokeStyle = 'rgba(200,130,160,0.3)';
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(-p.size, 0);
              ctx.lineTo(p.size, 0);
              ctx.stroke();
              ctx.restore();
              break;

            case 'leaf':
              p.x += (Math.sin(now * 0.0006 + p.wobble) * 1 + p.vx) * (dt / 16);
              p.y += (Math.cos(now * 0.0004 + p.wobble) * 0.4 + p.vy) * (dt / 16);
              p.rot += p.rotSpeed * (dt / 16);
              if (p.y > canvas.height + 30 || p.x < -30 || p.x > canvas.width + 30) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              // 画柳叶形
              const leafColor = i % 3 === 0 ? '#d97642' : i % 3 === 1 ? '#f4c96b' : '#b8541a';
              const leafGrad = ctx.createLinearGradient(0, -p.size, 0, p.size);
              leafGrad.addColorStop(0, leafColor);
              leafGrad.addColorStop(1, '#8b3e1f');
              ctx.fillStyle = leafGrad;
              ctx.globalAlpha = 0.85;
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 1.5);
              ctx.quadraticCurveTo(p.size * 0.8, 0, 0, p.size * 1.5);
              ctx.quadraticCurveTo(-p.size * 0.8, 0, 0, -p.size * 1.5);
              ctx.fill();
              ctx.globalAlpha = 1;
              // 叶脉
              ctx.strokeStyle = 'rgba(80,40,20,0.5)';
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 1.3);
              ctx.lineTo(0, p.size * 1.3);
              ctx.stroke();
              ctx.restore();
              break;

            case 'bubble':
              p.y += p.vy * (dt / 16);
              p.x += Math.sin(now * 0.001 + p.wobble) * 0.3 * (dt / 16);
              if (p.y < -30) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              // 画泡泡
              ctx.strokeStyle = `rgba(255,255,255,${p.opacity * 0.8})`;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.stroke();
              // 内部高光
              const bgrad = ctx.createRadialGradient(p.x - p.size * 0.3, p.y - p.size * 0.3, 0, p.x, p.y, p.size);
              bgrad.addColorStop(0, `rgba(255,255,255,${p.opacity * 0.4})`);
              bgrad.addColorStop(1, `rgba(200,230,255,${p.opacity * 0.1})`);
              ctx.fillStyle = bgrad;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              // 小高光点
              ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
              ctx.beginPath();
              ctx.arc(p.x - p.size * 0.35, p.y - p.size * 0.35, p.size * 0.15, 0, Math.PI * 2);
              ctx.fill();
              break;

            case 'sparkle':
              p.life += dt;
              if (p.life > p.maxLife) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              p.x += p.vx * (dt / 16);
              p.y += p.vy * (dt / 16);
              const lifeRatio = p.life / p.maxLife;
              const sp = Math.sin(lifeRatio * Math.PI);
              const sgrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
              sgrad.addColorStop(0, `${scene.accentColor}${Math.round(sp * 200).toString(16).padStart(2, '0')}`);
              sgrad.addColorStop(0.3, `${scene.accentColor}${Math.round(sp * 80).toString(16).padStart(2, '0')}`);
              sgrad.addColorStop(1, `${scene.accentColor}00`);
              ctx.fillStyle = sgrad;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
              ctx.fill();
              // 十字星芒
              ctx.strokeStyle = `rgba(255,240,200,${sp * 0.8})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x - p.size * 4 * sp, p.y);
              ctx.lineTo(p.x + p.size * 4 * sp, p.y);
              ctx.moveTo(p.x, p.y - p.size * 4 * sp);
              ctx.lineTo(p.x, p.y + p.size * 4 * sp);
              ctx.stroke();
              break;

            case 'dust':
              p.x += p.vx * (dt / 16);
              p.y += p.vy * (dt / 16);
              p.life += dt;
              if (p.life > p.maxLife || p.y < -10 || p.y > canvas.height + 10 || p.x < -10 || p.x > canvas.width + 10) {
                particles[i] = spawnParticle(scene, canvas.width, canvas.height, false, i);
                continue;
              }
              const dustAlpha = Math.min(1, p.life / 1500) * (1 - Math.min(1, (p.life - p.maxLife + 2000) / 2000));
              ctx.fillStyle = `rgba(200,210,255,${dustAlpha * 0.3})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              break;

            case 'cloud':
              p.x += p.vx * (dt / 16);
              if (p.x > canvas.width + 150) p.x = -150;
              // 画模糊云
              const cgrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
              cgrad.addColorStop(0, `rgba(255,255,255,${p.opacity * 0.3})`);
              cgrad.addColorStop(1, `rgba(255,255,255,0)`);
              ctx.fillStyle = cgrad;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              break;
          }
        }

        rafRef.current = requestAnimationFrame(draw);
      };

      rafRef.current = requestAnimationFrame(draw);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, [scene, width, height]);

    if (scene.particleKind === 'none') return null;

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    );
  }
);

// 粒子生成器
const spawnParticle = (scene: SceneDefinition, width: number, height: number, initial: boolean, seed: number): Particle => {
  const r = seededRandom(seed + scene.id.length * 13 + (initial ? 1 : Math.random() * 1000));
  const r2 = seededRandom(seed * 7 + 41);
  const r3 = seededRandom(seed * 13 + 97);

  switch (scene.particleKind) {
    case 'rain':
      return {
        x: initial ? r * width : r * width * 0.4 - width * 0.1,
        y: initial ? r * height : -20,
        vx: 2 + r2 * 2,
        vy: 12 + r3 * 8,
        size: 1 + r * 1.5,
        opacity: 0.3 + r * 0.4,
        rot: 0,
        rotSpeed: 0,
        life: 0,
        maxLife: 0,
        wobble: r * 6,
      };
    case 'snow':
      return {
        x: r * width,
        y: initial ? r * height : -10,
        vx: -0.3 + r2 * 0.6,
        vy: 0.4 + r3 * 0.8,
        size: 1.5 + r * 2.5,
        opacity: 0.5 + r * 0.5,
        rot: r * Math.PI,
        rotSpeed: (r2 - 0.5) * 0.02,
        life: 0,
        maxLife: 0,
        wobble: r * 10,
      };
    case 'firefly':
      return {
        x: width * 0.1 + r * width * 0.85,
        y: height * 0.35 + r2 * height * 0.55,
        vx: (r2 - 0.5) * 0.3,
        vy: (r3 - 0.5) * 0.25,
        size: 0.8 + r * 1.2,
        opacity: 0.8,
        rot: 0,
        rotSpeed: 0,
        life: r * 2000,
        maxLife: 2000 + r2 * 4000,
        wobble: r * 20,
      };
    case 'petal':
      return {
        x: r * width,
        y: initial ? r * height : -20,
        vx: -0.5 + r2 * 1,
        vy: 0.5 + r3 * 0.8,
        size: 5 + r * 6,
        opacity: 0.75 + r * 0.25,
        rot: r * Math.PI * 2,
        rotSpeed: (r2 - 0.5) * 0.015,
        life: 0,
        maxLife: 0,
        wobble: r * 15,
      };
    case 'leaf':
      return {
        x: r * width,
        y: initial ? r * height : -20,
        vx: -0.6 + r2 * 1.2,
        vy: 0.6 + r3 * 0.6,
        size: 6 + r * 5,
        opacity: 0.8 + r * 0.2,
        rot: r * Math.PI * 2,
        rotSpeed: (r2 - 0.5) * 0.025,
        life: 0,
        maxLife: 0,
        wobble: r * 10,
      };
    case 'bubble':
      return {
        x: width * 0.2 + r * width * 0.6,
        y: initial ? height * 0.4 + r * height * 0.55 : height + 20,
        vx: 0,
        vy: -0.3 - r2 * 0.5,
        size: 3 + r * 8,
        opacity: 0.4 + r * 0.4,
        rot: 0,
        rotSpeed: 0,
        life: 0,
        maxLife: 0,
        wobble: r * 20,
      };
    case 'sparkle':
      return {
        x: r * width,
        y: height * 0.1 + r2 * height * 0.8,
        vx: (r2 - 0.5) * 0.05,
        vy: -0.2 - r3 * 0.2,
        size: 0.8 + r * 1.5,
        opacity: 0.9,
        rot: 0,
        rotSpeed: 0,
        life: r * 2000,
        maxLife: 1500 + r2 * 2500,
        wobble: 0,
      };
    case 'dust':
      return {
        x: r * width,
        y: r * height,
        vx: (r2 - 0.5) * 0.05,
        vy: (r3 - 0.5) * 0.08,
        size: 0.5 + r * 1.5,
        opacity: 0.3,
        rot: 0,
        rotSpeed: 0,
        life: r * 2000,
        maxLife: 3000 + r2 * 4000,
        wobble: 0,
      };
    case 'cloud':
      return {
        x: initial ? r * width : -150,
        y: height * 0.1 + r * height * 0.3,
        vx: 0.08 + r2 * 0.1,
        vy: 0,
        size: 40 + r * 60,
        opacity: 0.4 + r2 * 0.3,
        rot: 0,
        rotSpeed: 0,
        life: 0,
        maxLife: 0,
        wobble: 0,
      };
    default:
      return { x: 0, y: 0, vx: 0, vy: 0, size: 0, opacity: 0, rot: 0, rotSpeed: 0, life: 0, maxLife: 0, wobble: 0 };
  }
};

// ========================================================
// 星空 / 极光 Canvas
// ========================================================
const StarCanvas = memo(
  ({ scene, width, height }: { scene: SceneDefinition; width: number; height: number; time: number }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const starsRef = useRef<{ x: number; y: number; size: number; phase: number; speed: number }[]>([]);
    const rafRef = useRef<number | null>(null);
    const initedRef = useRef(false);

    useEffect(() => {
      if (!scene.starEnabled && !scene.auroraEnabled) return;
      starsRef.current = Array.from({ length: 180 }, (_, i) => ({
        x: seededRandom(i + 1) * width,
        y: seededRandom(i + 1) * height * 0.75,
        size: 0.4 + seededRandom(i + 3) * 1.6,
        phase: seededRandom(i + 5) * Math.PI * 2,
        speed: 0.0005 + seededRandom(i + 7) * 0.0015,
      }));
      initedRef.current = true;
    }, [scene, width, height]);

    useEffect(() => {
      if (!scene.starEnabled && !scene.auroraEnabled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let start: number | null = null;

      const draw = (now: number) => {
        if (start === null) start = now;
        const elapsed = now - start;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 极光
        if (scene.auroraEnabled) {
          const bands = [
            { y: 0.15, amp: 30, freq: 0.004, speed: 0.002, color: '80, 220, 170', height: 180 },
            { y: 0.25, amp: 45, freq: 0.003, speed: 0.0015, color: '140, 180, 255', height: 160 },
            { y: 0.2, amp: 25, freq: 0.005, speed: 0.0025, color: '180, 140, 220', height: 140 },
          ];
          for (const band of bands) {
            const grad = ctx.createLinearGradient(0, canvas.height * band.y - band.height, 0, canvas.height * band.y + band.height);
            grad.addColorStop(0, `rgba(${band.color},0)`);
            grad.addColorStop(0.4, `rgba(${band.color},0.35)`);
            grad.addColorStop(0.55, `rgba(${band.color},0.25)`);
            grad.addColorStop(1, `rgba(${band.color},0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, canvas.height * band.y - band.height);
            for (let x = 0; x <= canvas.width; x += 6) {
              const y =
                canvas.height * band.y +
                Math.sin(x * band.freq + elapsed * band.speed) * band.amp +
                Math.sin(x * band.freq * 2 + elapsed * band.speed * 1.5) * band.amp * 0.3;
              ctx.lineTo(x, y);
            }
            for (let x = canvas.width; x >= 0; x -= 6) {
              const y =
                canvas.height * band.y +
                Math.sin(x * band.freq + elapsed * band.speed) * band.amp +
                band.height;
              ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
          }
        }

        // 星星
        if (scene.starEnabled) {
          for (const s of starsRef.current) {
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * s.speed + s.phase));
            ctx.fillStyle = `rgba(255, 250, 235, ${twinkle})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
            if (s.size > 1.3) {
              ctx.fillStyle = `rgba(200, 220, 255, ${twinkle * 0.3})`;
              ctx.beginPath();
              ctx.arc(s.x, s.y, s.size * 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // 少量特别亮的星
          for (let i = 0; i < 10; i++) {
            const x = seededRandom(i * 19 + 101) * canvas.width;
            const y = seededRandom(i * 23 + 103) * canvas.height * 0.6;
            const t = Math.abs(Math.sin(elapsed * 0.001 + i));
            ctx.fillStyle = `rgba(255,255,255,${0.4 + t * 0.4})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.5 + t * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        rafRef.current = requestAnimationFrame(draw);
      };
      rafRef.current = requestAnimationFrame(draw);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, [scene]);

    if (!scene.starEnabled && !scene.auroraEnabled) return null;
    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    );
  }
);

// ========================================================
// 光线 (丁达尔效应) SVG
// ========================================================
const LightRayLayer = memo(({ scene }: { scene: SceneDefinition; time: number }) => {
  if (!scene.lightRayEnabled) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="absolute"
        style={{
          top: '-10%',
          left: `${15 + i * 18}%`,
          width: '12%',
          height: '140%',
          background: `linear-gradient(180deg, ${scene.accentColor}55, transparent)`,
          transform: `rotate(${8 + i * 2}deg)`,
          animation: `rayPulse${i} 6s ease-in-out infinite`,
          animationDelay: `${i * 1.2}s`,
          filter: 'blur(40px)',
        }}
      />
    ))}
    <style>
      {[0, 1, 2, 3, 4].map((i) => `@keyframes rayPulse${i} { 0%, 100% { opacity: 0.08; } 50% { opacity: 0.18; } }`).join('\n')}
    </style>
  </div>
  );
});

// ========================================================
// 主体组件
// ========================================================
export function LiveStream() {
  const navigate = useNavigate();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const [size, setSize] = useState({ w: 1280, h: 720 });
  const scene = SCENES[sceneIdx];

  // 画布尺寸
  useEffect(() => {
    const update = () => {
      setSize({
        w: window.innerWidth * window.devicePixelRatio,
        h: window.innerHeight * window.devicePixelRatio,
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // tick用于文字刷新和在线人数
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 2000);
    return () => clearInterval(t);
  }, []);

  // 每 45 秒自动切换
  useEffect(() => {
    const t = setInterval(() => {
      setSceneIdx((i) => (i + 1) % SCENES.length);
    }, 45000);
    return () => clearInterval(t);
  }, []);

  const shuffleScene = useCallback(() => {
    const next = (sceneIdx + 1 + Math.floor(Math.random() * (SCENES.length - 1))) % SCENES.length;
    setSceneIdx(next === sceneIdx ? (next + 1) % SCENES.length : next);
  }, [sceneIdx]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden" style={{ background: '#000000' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={scene.id}
          className="absolute inset-0"
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(10px)' }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
        >
          {/* 天空底色 */}
          <SkyLayer scene={scene} time={0} />

          {/* 星空 / 极光 */}
          <StarCanvas scene={scene} width={size.w} height={size.h} time={0} />

          {/* 云层 */}
          <CloudLayer scene={scene} time={0} />

          {/* 光线 */}
          <LightRayLayer scene={scene} time={0} />

          {/* 海浪 / 水面 */}
          <WaveCanvas scene={scene} width={size.w} height={size.h} time={0} />

          {/* 山脉 */}
          <MountainLayer scene={scene} time={0} />

          {/* 树木 */}
          <TreeLayer scene={scene} time={0} />

          {/* 粒子 */}
          <ParticleCanvas scene={scene} width={size.w} height={size.h} time={0} />

          {/* 屏幕暗角 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)`,
            }}
          />

          {/* 轻微的色彩微变化 - 模拟长时间曝光 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `${scene.accentColor}08`,
              mixBlendMode: 'soft-light',
              animation: 'softPulse 8s ease-in-out infinite',
              opacity: 0.55,
            }}
          />
          <style>
            {`@keyframes softPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 0.6; } }`}
          </style>
        </motion.div>
      </AnimatePresence>

      {/* UI 顶栏 */}
      <header className="absolute top-0 left-0 right-0 z-30">
        <div className="flex items-center gap-3 px-6 pt-8 pb-4 bg-gradient-to-b from-black/50 to-transparent backdrop-blur-[1px]">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/70 text-xs font-bold text-white">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                LIVE
              </span>
              <span className="text-xs text-white/70">实时陪伴</span>
            </div>
            <h1 className="text-white font-serif text-lg font-bold tracking-wide">{scene.title}</h1>
            <p className="text-xs text-white/70">{scene.subtitle}</p>
          </div>
          <button
            onClick={shuffleScene}
            className="p-2 text-white hover:bg-white/15 rounded-full transition-colors"
            title="切换下一个场景"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      {/* 场景标签切换 */}
      <div className="absolute bottom-24 left-0 right-0 z-20 px-4">
        <div className="flex gap-1.5 justify-center overflow-x-auto pb-2 scrollbar-hide max-w-4xl mx-auto">
          {SCENES.map((s, i) => (
            <motion.button
              key={s.id}
              onClick={() => setSceneIdx(i)}
              className={`flex-shrink-0 px-3 py-2 rounded-full text-xs font-medium backdrop-blur-md transition-all ${
                i === sceneIdx
                  ? 'bg-white text-gray-900 shadow-xl scale-105'
                  : 'bg-black/30 text-white/85 hover:bg-black/50 border border-white/10'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {s.title}
            </motion.button>
          ))}
        </div>
      </div>

      {/* 底部信息栏 */}
      <div className="absolute bottom-6 left-0 right-0 z-20 px-6">
        <div className="flex items-center justify-center gap-3 text-xs text-white/85 max-w-xl mx-auto flex-wrap">
          <span className="flex items-center gap-2 backdrop-blur-sm px-3 py-1.5 rounded-full bg-black/25 border border-white/5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span>{1280 + (tick % 120)} 在线陪伴</span>
          </span>
          <span className="flex items-center gap-2 backdrop-blur-sm px-3 py-1.5 rounded-full bg-black/25 border border-white/5">
            <span>⏱</span>
            <span>已陪伴 {5 + (tick % 12)} 分钟</span>
          </span>
          <span className="flex items-center gap-2 backdrop-blur-sm px-3 py-1.5 rounded-full bg-black/25 border border-white/5">
            <span>🎵</span>
            <span>自然白噪音</span>
          </span>
        </div>
      </div>
    </div>
  );
}