
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import BedtimeMonitor from './components/BedtimeMonitor';
import SleepRecorder from './components/SleepRecorder';
import MysticShop from './components/MysticShop';
import SocialHub from './components/SocialHub';
import CatCompanion from './components/CatCompanion';
import { AppTab, UserState, CatState, Friend } from './types';

const SAVE_KEY = 'luna_app_data_v3';

const INITIAL_CAT: CatState = {
  name: '糯米',
  happiness: 80,
  hunger: 70,
  level: 1,
  exp: 0,
  outfit: 'none',
  status: 'happy'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [user, setUser] = useState<UserState>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      isRegistered: false,
      profile: { id: Math.random().toString(36).slice(2, 7).toUpperCase(), name: '', avatar: '🐱' },
      stardust: 500,
      unlockedRingtones: ['classic'],
      activeRingtone: 'https://www.soundjay.com/buttons/beep-07a.mp3',
      friends: [
        { id: 'MEOW1', name: '猫耳女侠', avatar: '🦊', stardust: 2100, cat: { ...INITIAL_CAT, name: '团子' }, lastInteraction: '' }
      ],
      cat: INITIAL_CAT,
      streak: 0
    };
  });

  // 每次状态改变都持久化
  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(user));
  }, [user]);

  const handleRegister = (name: string, avatar: string) => {
    setUser(prev => ({ ...prev, isRegistered: true, profile: { ...prev.profile, name, avatar } }));
  };

  const handleUpdateStardust = (delta: number) => {
    setUser(prev => ({ ...prev, stardust: Math.max(0, prev.stardust + delta) }));
  };

  const handleAddFriend = (id: string) => {
    if (user.friends.some(f => f.id === id)) return alert("已经是好友啦！");
    // 模拟搜索到好友
    const newFriend: Friend = {
      id,
      name: `新猫友_${id}`,
      avatar: ['🐰', '🐼', '🐨'][Math.floor(Math.random() * 3)],
      stardust: 100,
      cat: { ...INITIAL_CAT, name: '幸运儿' },
      lastInteraction: ''
    };
    setUser(prev => ({ ...prev, friends: [...prev.friends, newFriend] }));
    alert("添加成功！");
  };

  const handleInteractFriend = (friendId: string, action: 'feed' | 'pet') => {
    const cost = action === 'feed' ? 30 : 0;
    if (user.stardust < cost) return alert("星尘不足！");
    
    setUser(prev => ({
      ...prev,
      stardust: prev.stardust - cost,
      friends: prev.friends.map(f => f.id === friendId ? {
        ...f,
        cat: { ...f.cat, happiness: Math.min(100, f.cat.happiness + 5) }
      } : f)
    }));
  };

  if (!user.isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFF9F9]">
        <div className="sketch-border p-10 w-full max-w-sm space-y-8 animate-in zoom-in duration-500">
          <div className="text-center">
            <h2 className="text-3xl font-hand mb-2">领取你的小猫</h2>
            <p className="text-sm text-slate-400">设置你的梦境 ID</p>
          </div>
          <input 
            id="reg-name"
            type="text" 
            placeholder="给它起个名字..."
            className="w-full p-4 sketch-border bg-transparent outline-none font-bold"
          />
          <div className="grid grid-cols-4 gap-4">
            {['🐱', '🦊', '🐰', '🐼'].map(a => (
              <button 
                key={a} 
                onClick={() => setUser(prev => ({ ...prev, profile: { ...prev.profile, avatar: a } }))}
                className={`text-3xl p-3 sketch-border ${user.profile.avatar === a ? 'bg-pink-100' : 'bg-white'}`}
              >
                {a}
              </button>
            ))}
          </div>
          <button 
            onClick={() => {
              const val = (document.getElementById('reg-name') as HTMLInputElement).value;
              if (val) handleRegister(val, user.profile.avatar);
            }}
            className="btn-primary w-full py-4 text-xl font-hand"
          >
            开启梦境
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen pb-32 relative">
      <header className="p-8 flex justify-between items-center">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {user.profile.id}</p>
          <h1 className="text-3xl font-hand">你好, {user.profile.name}</h1>
        </div>
        <div className="bg-white sketch-border px-4 py-2 flex items-center gap-2">
          <span className="text-amber-500">✦</span>
          <span className="font-bold text-sm">{user.stardust}</span>
        </div>
      </header>

      <main className="px-6 space-y-10">
        {activeTab === 'home' && (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="soft-card p-8 bg-gradient-to-br from-pink-100 to-orange-50 border-0">
               <h3 className="font-hand text-xl mb-2">筑梦进度</h3>
               <div className="flex gap-1">
                  {[1,2,3,4,5,6,7].map(i => (
                    <div key={i} className={`h-8 w-8 sketch-border flex items-center justify-center ${i <= user.streak ? 'bg-pink-300' : 'bg-white'}`}>
                      {i <= user.streak ? '✨' : ''}
                    </div>
                  ))}
               </div>
            </div>
            <BedtimeMonitor 
              stardust={user.stardust} 
              onUpdateStardust={handleUpdateStardust} 
              activeRingtone={user.activeRingtone} 
            />
          </div>
        )}

        {activeTab === 'cat' && (
          <CatCompanion 
            cat={user.cat} 
            onFeed={() => {
               if (user.stardust >= 50) {
                 handleUpdateStardust(-50);
                 setUser(prev => ({ ...prev, cat: { ...prev.cat, hunger: Math.min(100, prev.cat.hunger + 30) } }));
               }
            }}
          />
        )}

        {activeTab === 'social' && (
          <SocialHub 
            friends={user.friends} 
            onAddFriend={handleAddFriend}
            onInteract={handleInteractFriend}
          />
        )}

        {activeTab === 'mystic' && (
          <MysticShop 
            stardust={user.stardust}
            active={user.activeRingtone}
            onSelect={(url) => setUser(prev => ({ ...prev, activeRingtone: url }))}
            onUpdateStardust={handleUpdateStardust}
          />
        )}
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
