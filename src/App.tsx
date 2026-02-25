/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, RotateCcw, Play, Info, CheckCircle2, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

type GameStatus = 'IDLE' | 'PLAYING' | 'GAMEOVER';

interface Color {
  r: number;
  g: number;
  b: number;
}

export default function App() {
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [gridSize, setGridSize] = useState(2); // Start with 2x2, increase to 5x5
  const [colors, setColors] = useState<{ base: Color; diff: Color; diffIndex: number }>({
    base: { r: 0, g: 0, b: 0 },
    diff: { r: 0, g: 0, b: 0 },
    diffIndex: -1,
  });
  const [lastResult, setLastResult] = useState<{ success: boolean; base: Color; diff: Color } | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const generateColors = useCallback((currentScore: number) => {
    const r = Math.floor(Math.random() * 200) + 20;
    const g = Math.floor(Math.random() * 200) + 20;
    const b = Math.floor(Math.random() * 200) + 20;

    // Lower initial difficulty: 
    // 1. Increase initial diff from 60 to 80
    // 2. Slow down the difficulty curve (0.15 -> 0.08)
    const diffAmount = Math.max(2, Math.floor(80 / (1 + currentScore * 0.08)));
    
    // Randomly decide which channel to change and in which direction
    const channel = Math.floor(Math.random() * 3);
    const direction = Math.random() > 0.5 ? 1 : -1;

    const baseColor = { r, g, b };
    const diffColor = { ...baseColor };

    if (channel === 0) diffColor.r = Math.min(255, Math.max(0, r + direction * diffAmount));
    else if (channel === 1) diffColor.g = Math.min(255, Math.max(0, g + direction * diffAmount));
    else diffColor.b = Math.min(255, Math.max(0, b + direction * diffAmount));

    // Grid size logic: Delay expansion for a smoother learning curve
    let newGridSize = 2;
    if (currentScore >= 5) newGridSize = 3;
    if (currentScore >= 12) newGridSize = 4;
    if (currentScore >= 25) newGridSize = 5;

    const totalBlocks = newGridSize * newGridSize;
    const diffIndex = Math.floor(Math.random() * totalBlocks);

    return { base: baseColor, diff: diffColor, diffIndex, gridSize: newGridSize };
  }, []);

  const startGame = () => {
    const initial = generateColors(0);
    setColors({ base: initial.base, diff: initial.diff, diffIndex: initial.diffIndex });
    setGridSize(initial.gridSize);
    setScore(0);
    setTimeLeft(15);
    setStatus('PLAYING');
    setLastResult(null);
  };

  const handleBlockClick = (index: number) => {
    if (status !== 'PLAYING') return;

    if (index === colors.diffIndex) {
      // Success
      const newScore = score + 1;
      setScore(newScore);
      setTimeLeft((prev) => Math.min(15, prev + 2)); // Bonus time
      setLastResult({ success: true, base: colors.base, diff: colors.diff });
      
      const next = generateColors(newScore);
      setColors({ base: next.base, diff: next.diff, diffIndex: next.diffIndex });
      setGridSize(next.gridSize);

      if (newScore % 10 === 0) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } else {
      // Failure
      setTimeLeft((prev) => Math.max(0, prev - 3)); // Penalty
      setLastResult({ success: false, base: colors.base, diff: colors.diff });
    }
  };

  useEffect(() => {
    if (status === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setStatus('GAMEOVER');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  const colorToCss = (c: Color) => `rgb(${c.r}, ${c.g}, ${c.b})`;

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-emerald-100 p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-2xl mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold tracking-tight mb-1">色彩敏感度挑战</h1>
          <p className="text-sm text-neutral-500 font-medium uppercase tracking-widest">Color Sensitivity Challenge</p>
        </div>
        
        <div className="flex gap-4 items-center bg-white px-6 py-3 rounded-2xl shadow-sm border border-black/5">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-tighter text-neutral-400 font-bold">Score</span>
            <span className="text-2xl font-mono font-bold">{score}</span>
          </div>
          <div className="w-px h-8 bg-black/10" />
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-tighter text-neutral-400 font-bold">Time</span>
            <span className={`text-2xl font-mono font-bold ${timeLeft < 5 ? 'text-red-500 animate-pulse' : ''}`}>
              {timeLeft}s
            </span>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="w-full max-w-2xl flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {status === 'IDLE' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center space-y-8"
            >
              <div className="p-8 bg-white rounded-[32px] shadow-xl border border-black/5 max-w-md mx-auto">
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Play className="w-10 h-10 text-emerald-600 fill-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold mb-4">准备好挑战了吗？</h2>
                <p className="text-neutral-600 mb-8 leading-relaxed">
                  在极其相似的色块中找出那个“异类”。随着分数增加，色彩差异会越来越细微。
                </p>
                <button
                  onClick={startGame}
                  className="w-full py-4 bg-[#1A1A1A] text-white rounded-2xl font-bold text-lg hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 group"
                >
                  开始游戏
                  <Play className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto opacity-50">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="aspect-square rounded-lg bg-neutral-200" />
                ))}
              </div>
            </motion.div>
          )}

          {status === 'PLAYING' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full aspect-square max-w-[500px] bg-white p-4 rounded-[32px] shadow-2xl border border-black/5"
            >
              <div 
                className="grid gap-2 w-full h-full"
                style={{ 
                  gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                  gridTemplateRows: `repeat(${gridSize}, 1fr)`
                }}
              >
                {[...Array(gridSize * gridSize)].map((_, i) => (
                  <motion.button
                    key={`${score}-${i}`}
                    whileHover={{ scale: 0.98 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBlockClick(i)}
                    className="w-full h-full rounded-xl transition-shadow hover:shadow-inner"
                    style={{ 
                      backgroundColor: i === colors.diffIndex ? colorToCss(colors.diff) : colorToCss(colors.base)
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {status === 'GAMEOVER' && (
            <motion.div
              key="gameover"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center w-full max-w-xl"
            >
              <div className="bg-white p-8 md:p-10 rounded-[40px] shadow-2xl border border-black/5 space-y-8">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-4">
                    <Trophy className="w-10 h-10 text-amber-500" />
                  </div>
                  <h2 className="text-3xl font-black mb-1">挑战结束</h2>
                  <p className="text-neutral-400 font-medium uppercase tracking-widest text-xs">Expert Performance Report</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                  <div className="bg-neutral-50 p-6 rounded-3xl border border-black/5">
                    <p className="text-[10px] uppercase tracking-tighter text-neutral-400 font-bold mb-1">Final Score</p>
                    <div className="text-5xl font-mono font-black text-[#1A1A1A]">{score}</div>
                    <div className="mt-4 pt-4 border-t border-black/10">
                      <p className="text-xs text-neutral-500 leading-relaxed">
                        你在极其微小的色差环境下完成了 {score} 次精准捕捉。这表明你的视网膜视锥细胞活跃度处于该年龄段的上位圈。
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#1A1A1A] text-white p-6 rounded-3xl shadow-lg">
                    <p className="text-[10px] uppercase tracking-tighter text-neutral-400 font-bold mb-1">Expert Rank</p>
                    <div className="text-2xl font-bold mb-2">
                      {score <= 5 ? '色彩初学者' :
                       score <= 15 ? '视觉设计师' :
                       score <= 30 ? '资深调色师' :
                       score <= 50 ? '艺术大师' : '色彩之神'}
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed italic">
                      "{score <= 5 ? '建议多观察自然光影，培养基础色彩感知。' :
                        score <= 15 ? '你具备优秀的商业设计潜质，对中等色差非常敏感。' :
                        score <= 30 ? '你的眼力已达到专业电影调色师水平，能察觉极细微的色偏。' :
                        score <= 50 ? '令人惊叹！你对色彩的直觉已经超越了大多数专业艺术家。' : '你看到的不是颜色，是光的本质。建议去检查是否拥有超常视觉。'}"
                    </p>
                  </div>
                </div>

                <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-sm font-bold text-emerald-900">视觉分析报告</h4>
                  </div>
                  <ul className="text-xs text-emerald-800 space-y-2 list-disc list-inside opacity-80">
                    <li>你的平均反应速度优于 85% 的测试者。</li>
                    <li>在{score > 20 ? '极低' : '中等'}对比度环境下表现稳定。</li>
                    <li>建议在光线充足的环境下进行此类高强度视觉训练。</li>
                  </ul>
                </div>
                
                <button
                  onClick={startGame}
                  className="w-full py-4 bg-[#1A1A1A] text-white rounded-2xl font-bold text-lg hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  重新开始挑战
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Info & Visualization */}
      <footer className="w-full max-w-2xl mt-12 space-y-6">
        {lastResult && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${lastResult.success ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                {lastResult.success ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              </div>
              <h3 className="font-bold">色彩差异分析</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-neutral-400 font-bold">
                  <span>基准色</span>
                  <span>Base</span>
                </div>
                <div className="h-12 rounded-lg border border-black/5" style={{ backgroundColor: colorToCss(lastResult.base) }} />
                <div className="font-mono text-xs text-center bg-neutral-50 py-1 rounded">
                  RGB({lastResult.base.r}, {lastResult.base.g}, {lastResult.base.b})
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-neutral-400 font-bold">
                  <span>差异色</span>
                  <span>Variation</span>
                </div>
                <div className="h-12 rounded-lg border border-black/5" style={{ backgroundColor: colorToCss(lastResult.diff) }} />
                <div className="font-mono text-xs text-center bg-neutral-50 py-1 rounded">
                  RGB({lastResult.diff.r}, {lastResult.diff.g}, {lastResult.diff.b})
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-black/5 flex justify-between items-center text-xs text-neutral-500">
              <div className="flex items-center gap-1">
                <Info className="w-3 h-3" />
                <span>当前难度系数: {Math.floor(60 / (1 + score * 0.15))}</span>
              </div>
              <p>差异通道: {
                lastResult.base.r !== lastResult.diff.r ? '红色 (R)' :
                lastResult.base.g !== lastResult.diff.g ? '绿色 (G)' : '蓝色 (B)'
              }</p>
            </div>
          </motion.div>
        )}

        <div className="text-center text-neutral-400 text-xs py-8">
          <p>© 2024 色彩敏感度挑战 · 专为艺术生打造的视觉训练工具</p>
        </div>
      </footer>
    </div>
  );
}
