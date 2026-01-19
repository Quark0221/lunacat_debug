
import React, { useState } from 'react';
import { CatState } from '../types';

interface Props {
  cat: CatState;
  onFeed?: () => void;
  isReadOnly?: boolean;
}

const CatCompanion: React.FC<Props> = ({ cat, onFeed, isReadOnly = false }) => {
  const [isPetting, setIsPetting] = useState(false);

  return (
    <div className="flex flex-col items-center py-6 space-y-8">
      <div 
        className={`relative w-64 h-64 flex items-center justify-center cat-float ${isPetting ? 'scale-110' : ''}`}
        onClick={() => {
          if (!isReadOnly) {
            setIsPetting(true);
            setTimeout(() => setIsPetting(false), 1000);
          }
        }}
      >
        {/* 手绘感背景光晕 */}
        <div className="absolute inset-4 bg-pink-100 rounded-full blur-2xl opacity-50"></div>
        
        {/* 猫咪本体 (使用大型手绘表情 + 装饰) */}
        <div className="relative text-[10rem] cursor-pointer select-none">
          {isPetting ? '😽' : (cat.status === 'happy' ? '🐱' : '😿')}
          
          {/* 装饰件 */}
          {cat.outfit === 'hat' && <span className="absolute -top-4 left-6 text-5xl">👒</span>}
          {cat.outfit === 'scarf' && <span className="absolute bottom-10 left-10 text-4xl">🧣</span>}
        </div>
        
        {isPetting && <div className="absolute top-0 right-0 text-3xl animate-bounce">❤️</div>}
      </div>

      <div className="text-center w-full max-w-xs space-y-4">
        <h3 className="text-3xl font-hand">{cat.name}</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
            <span>饱腹度</span>
            <span>{cat.hunger}%</span>
          </div>
          <div className="h-3 w-full bg-slate-100 sketch-border overflow-hidden">
            <div className="h-full bg-orange-300 transition-all duration-500" style={{ width: `${cat.hunger}%` }} />
          </div>
        </div>

        {!isReadOnly && (
          <button 
            onClick={onFeed}
            className="w-full btn-primary py-4 flex items-center justify-center gap-3"
          >
            <span className="text-2xl">🥫</span>
            <span>喂食 (✦50)</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CatCompanion;
