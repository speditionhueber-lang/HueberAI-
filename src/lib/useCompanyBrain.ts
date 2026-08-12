import { useState, useEffect } from 'react';

export type AutonomyLevel = 'A_INFORM' | 'B_RECOMMEND' | 'C_CONFIRM' | 'D_AUTO_LIMITS' | 'E_AUTONOMOUS';

export interface DecisionRecord {
  id: string;
  situation: string;
  recommendation?: string;
  userDecision: string;
  outcome?: string;
  timestamp: string;
}

export interface CompanyBrain {
  knowledgeBase: string[];
  decisionMemory: DecisionRecord[];
  autonomy: Record<string, AutonomyLevel>;
  level: number;
  xp: number;
}

export function useCompanyBrain() {
  const [brain, setBrain] = useState<CompanyBrain>({
    knowledgeBase: [],
    decisionMemory: [],
    autonomy: {
      'emails': 'D_AUTO_LIMITS',
      'calendar': 'D_AUTO_LIMITS',
      'offers': 'B_RECOMMEND',
      'pricing': 'C_CONFIRM',
      'finance': 'A_INFORM'
    },
    level: 1, 
    xp: 0 
  });

  useEffect(() => {
    const stored = localStorage.getItem('company_brain');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setBrain({
          knowledgeBase: parsed.knowledgeBase || [],
          decisionMemory: parsed.decisionMemory || [],
          autonomy: parsed.autonomy || {
            'emails': 'D_AUTO_LIMITS',
            'calendar': 'D_AUTO_LIMITS',
            'offers': 'B_RECOMMEND',
            'pricing': 'C_CONFIRM',
            'finance': 'A_INFORM'
          },
          level: parsed.level || 1,
          xp: parsed.xp || 0
        });
      } catch (e) {}
    }

    const handleUpdate = (e: any) => setBrain(e.detail);
    window.addEventListener('brain_updated', handleUpdate);
    return () => window.removeEventListener('brain_updated', handleUpdate);
  }, []);

  return { brain };
}

// Helper to trigger from outside React components
export const emitBrainKnowledge = (fact: string, xpGain: number = 10) => {
    const stored = localStorage.getItem('company_brain');
    let prev: CompanyBrain = { 
      knowledgeBase: [], 
      decisionMemory: [],
      autonomy: {},
      level: 1, 
      xp: 0 
    };
    if (stored) {
      try { prev = { ...prev, ...JSON.parse(stored) }; } catch (e) {}
    }
    
    if (prev.knowledgeBase.includes(fact)) return;

    const newKnowledge = [...prev.knowledgeBase, fact];
    if (newKnowledge.length > 100) newKnowledge.shift();
    
    let newXp = prev.xp + xpGain;
    let newLevel = prev.level;
    
    if (newXp >= newLevel * 50) {
      newLevel += 1;
      newXp = 0;
    }

    const next = { ...prev, knowledgeBase: newKnowledge, level: newLevel, xp: newXp };
    localStorage.setItem('company_brain', JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('brain_updated', { detail: next }));
};

export const emitDecisionMemory = (situation: string, recommendation: string, userDecision: string) => {
    const stored = localStorage.getItem('company_brain');
    let prev: CompanyBrain = { 
      knowledgeBase: [], 
      decisionMemory: [],
      autonomy: {},
      level: 1, 
      xp: 0 
    };
    if (stored) {
      try { prev = { ...prev, ...JSON.parse(stored) }; } catch (e) {}
    }
    
    const newDecision: DecisionRecord = {
      id: Date.now().toString(),
      situation,
      recommendation,
      userDecision,
      timestamp: new Date().toISOString()
    };

    const newMem = [...(prev.decisionMemory || []), newDecision];
    if (newMem.length > 50) newMem.shift(); // keep last 50 decisions

    let newXp = prev.xp + 20;
    let newLevel = prev.level;
    if (newXp >= newLevel * 50) {
      newLevel += 1;
      newXp = 0;
    }

    const next = { ...prev, decisionMemory: newMem, level: newLevel, xp: newXp };
    localStorage.setItem('company_brain', JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('brain_updated', { detail: next }));
}
