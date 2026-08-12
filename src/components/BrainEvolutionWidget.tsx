import React, { useEffect, useState } from 'react';
import { useCompanyBrain } from '@/src/lib/useCompanyBrain';
import { Brain, Sparkles, Zap, ChevronRight, Target, Network } from 'lucide-react';

export function BrainEvolutionWidget() {
  const { brain } = useCompanyBrain();
  const [prevXp, setPrevXp] = useState(brain.xp);
  const [particles, setParticles] = useState<{id: number, val: number}[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  
  const xpRequired = brain.level * 50;
  const progressPercent = Math.min(100, Math.max(0, (brain.xp / xpRequired) * 100));

  useEffect(() => {
    if (brain.xp > prevXp || (brain.level > 1 && brain.xp < prevXp)) {
      let diff = brain.xp - prevXp;
      if (diff < 0) diff = brain.xp; // approximated for level up
      if (diff <= 0) diff = 10;
      
      const newParticle = { id: Date.now(), val: diff };
      setParticles(p => [...p, newParticle]);
      setTimeout(() => {
        setParticles(p => p.filter(x => x.id !== newParticle.id));
      }, 2500);
    }
    setPrevXp(brain.xp);
  }, [brain.xp, brain.level]);

  return (
    <div className="w-full bg-slate-900 rounded-xl shadow-xl overflow-hidden mb-6 relative group border border-slate-800">
      {/* Magical Background Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-950 via-purple-900/50 to-slate-900 z-0"></div>
      
      {/* Animated Glowing Orbs in Background */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-[80px] animate-pulse pointer-events-none" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Left Side: The Orb & Status */}
        <div className="flex items-center space-x-6 w-full md:w-auto">
          {/* The Magical Orb */}
          <div 
            className="relative w-24 h-24 flex items-center justify-center shrink-0 cursor-pointer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Spinning Rings */}
            <div className={`absolute inset-0 rounded-full border border-indigo-400/30 transition-transform duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`} style={{ animation: 'spin 12s linear infinite' }}></div>
            <div className={`absolute inset-1 rounded-full border border-fuchsia-400/20 transition-transform duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`} style={{ animation: 'spin 8s linear infinite reverse' }}></div>
            <div className={`absolute inset-3 rounded-full border border-cyan-400/30 transition-transform duration-700 ${isHovered ? 'scale-125' : 'scale-100'}`} style={{ animation: 'spin 15s linear infinite' }}></div>
            
            {/* Core Pulsing Glow */}
            <div className="absolute inset-5 bg-gradient-to-br from-indigo-500 to-fuchsia-600 rounded-full shadow-[0_0_30px_rgba(139,92,246,0.6)] animate-pulse flex items-center justify-center">
              <Network className="w-7 h-7 text-white/90 drop-shadow-md" />
            </div>

            {/* Particles (XP gains) */}
            {particles.map(p => (
              <div 
                key={p.id} 
                className="absolute top-0 right-0 font-bold text-fuchsia-300 text-sm drop-shadow-lg z-20 pointer-events-none"
                style={{
                  animation: 'floatUpAndFade 2.5s ease-out forwards',
                }}
              >
                +{p.val} XP
              </div>
            ))}
          </div>

          {/* Level Info */}
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <Sparkles className="w-4 h-4 text-fuchsia-400" />
              <h2 className="text-xl font-bold text-white tracking-wide">Unternehmens-Gehirn</h2>
            </div>
            <p className="text-slate-400 text-sm font-medium mb-3">
              Die KI lernt mit jedem Ihrer Klicks. Level {brain.level}
            </p>
            
            {/* XP Bar */}
            <div className="w-full max-w-xs relative">
              <div className="flex justify-between text-xs text-slate-400 mb-1 font-bold tracking-wider">
                <span>XP {brain.xp}</span>
                <span>ZUR NÄCHSTEN STUFE {xpRequired}</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 rounded-full relative transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercent}%` }}
                >
                  <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-white/30 animate-[pulse_2s_ease-in-out_infinite]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Missions / Motivation */}
        <div className="w-full md:w-auto flex-1 max-w-sm flex flex-col justify-center">
          <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-xl p-4 transition-all hover:bg-slate-800/80 hover:border-indigo-500/50 group">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Target className="w-4 h-4" />
              <span>KI-Training</span>
            </div>
            <p className="text-slate-300 text-sm mb-3">
              Ihre KI braucht Input, um autonomer zu werden. Kategorisieren Sie E-Mails oder bewerten Sie Aufgaben, um das Modell zu verbessern.
            </p>
            <div className="flex items-center text-xs font-bold text-fuchsia-400 group-hover:text-fuchsia-300 transition-colors">
              <Zap className="w-3 h-3 mr-1" />
              Nutzen Sie den Assistenten, um XP zu sammeln!
            </div>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatUpAndFade {
          0% { transform: translateY(0) scale(0.8); opacity: 1; }
          100% { transform: translateY(-40px) scale(1.2); opacity: 0; }
        }
      `}} />
    </div>
  );
}
