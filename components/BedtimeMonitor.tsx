
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  stardust: number;
  onUpdateStardust: (val: number) => void;
  activeRingtone: string;
}

const BedtimeMonitor: React.FC<Props> = ({ stardust, onUpdateStardust, activeRingtone }) => {
  const [isActive, setIsActive] = useState(false);
  const [isReminderActive, setIsReminderActive] = useState(false);
  const [timerStage, setTimerStage] = useState<'none' | 'initial' | 'persistent'>('none');
  const [timeRemaining, setTimeRemaining] = useState(0);
  
  const lastInteractionRef = useRef(Date.now());
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const triggerReminder = () => {
    setIsReminderActive(true);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const resetDetection = useCallback(() => {
    lastInteractionRef.current = Date.now();
    setIsReminderActive(false);
  }, []);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setTimerStage('none');
      setIsReminderActive(false);
      return;
    }

    setTimerStage('initial');
    let checkInterval = 300; // 5 Minutes in seconds
    setTimeRemaining(checkInterval);

    intervalRef.current = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          const timeSinceLastInteraction = (Date.now() - lastInteractionRef.current) / 1000;
          
          if (timeSinceLastInteraction < 30) {
            triggerReminder();
            setTimerStage('persistent');
            return 120; // 切换到2分钟间隔
          } else {
            onUpdateStardust(50);
            return timerStage === 'initial' ? 300 : 120; 
          }
        }
        return prev - 1;
      });
    }, 1000);

    window.addEventListener('mousedown', resetDetection);
    window.addEventListener('touchstart', resetDetection);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener('mousedown', resetDetection);
      window.removeEventListener('touchstart', resetDetection);
    };
  }, [isActive, onUpdateStardust, resetDetection, timerStage]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`glass-card p-8 relative overflow-hidden transition-all duration-500 ${isReminderActive ? 'ring-4 ring-pink-400/50 scale-[1.02]' : ''}`}>
      <audio ref={audioRef} src={activeRingtone} />
      
      <div className="flex justify-between items-start mb-10">
        <div>
          <h3 className="text-2xl font-fun font-bold text-slate-800">睡前专注</h3>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
            {timerStage === 'none' ? '准备好休息了吗？' : (timerStage === 'initial' ? '初始 5分钟 检查' : '严格 2分钟 检查')}
          </p>
        </div>
        <button 
          onClick={() => setIsActive(!isActive)}
          className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
            isActive ? 'bg-pink-100 text-pink-600 border border-pink-200' : 'btn-vibrant'
          }`}
        >
          {isActive ? '停止' : '开始专注'}
        </button>
      </div>

      <div className="flex flex-col items-center py-8">
        <div className={`w-40 h-40 rounded-[3rem] bg-white shadow-xl flex items-center justify-center text-6xl mb-10 transition-all duration-700 ${
          isReminderActive ? 'bg-pink-500 text-white animate-bounce' : (isActive ? 'bg-indigo-50 text-indigo-500 shadow-indigo-100' : 'bg-slate-50 text-slate-300')
        }`}>
          {isReminderActive ? '📵' : (isActive ? '💤' : '🌙')}
        </div>

        <div className="text-center w-full">
          {isActive ? (
            <div className="space-y-4">
              <p className={`text-lg font-bold ${isReminderActive ? 'text-pink-600' : 'text-slate-700'}`}>
                {isReminderActive ? '请放下手机' : '下次检查倒计时：'}
              </p>
              {!isReminderActive && (
                <div className="text-4xl font-fun font-bold text-indigo-600 bg-indigo-50 inline-block px-8 py-3 rounded-3xl border border-indigo-100">
                  {formatTime(timeRemaining)}
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-500 font-medium">点击开始，进入睡前放松模式</p>
          )}
        </div>
      </div>

      {isReminderActive && (
        <div className="absolute inset-0 bg-pink-500/5 pointer-events-none"></div>
      )}
    </div>
  );
};

export default BedtimeMonitor;
