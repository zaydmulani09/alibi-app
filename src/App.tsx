/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Home, 
  Lock, 
  Settings, 
  Plus, 
  ChevronRight, 
  CheckCircle2, 
  Sparkles, 
  Search, 
  Clock, 
  User, 
  Globe, 
  Bell, 
  Moon, 
  RefreshCw, 
  Zap,
  ArrowRight,
  Briefcase,
  Utensils,
  Calendar,
  AlertCircle,
  Copy,
  ChevronDown
} from 'lucide-react';
import { cn } from './lib/utils';
import { 
  Screen, 
  SavedAlibi, 
  Tone, 
  Audience, 
  Strength, 
  AlibiResult,
  FollowUp
} from './types';
import { generateAlibi } from './services/groqService';

// --- Mock Data ---
const INITIAL_VAULT: SavedAlibi[] = [
  {
    id: '1',
    title: 'Work Delay',
    date: 'Oct 24, 2023',
    status: 'Finalized',
    category: 'Work',
    tags: ['Work', 'Priority'],
    excuse: "I sincerely apologize for my absence at the briefing this morning. My primary transit route was unexpectedly compromised due to a structural integrity check on the main arterial bridge.",
    timeline: ["Departure 07:15 AM", "Delay Encountered", "Resolution 10:45 AM"],
    followups: []
  },
  {
    id: '2',
    title: 'Dinner Plan',
    date: 'Oct 22, 2023',
    status: 'Archived',
    category: 'Social',
    tags: ['Family', 'Personal'],
    excuse: "Verified booking confirmation for the rescheduled charity gala event.",
    timeline: [],
    followups: []
  },
  {
    id: '3',
    title: 'Event Conflict',
    date: 'Oct 19, 2023',
    status: 'Archived',
    category: 'Personal',
    tags: ['Work', 'Corporate'],
    excuse: "Emergency technical support call logs and incident report reference.",
    timeline: [],
    followups: []
  }
];

// --- Components ---

const Button = ({ 
  children, 
  className, 
  variant = 'primary', 
  isLoading = false,
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost', isLoading?: boolean }) => {
  const variants = {
    primary: 'bg-brand-primary text-brand-bg font-semibold hover:opacity-90',
    secondary: 'bg-brand-card text-white border border-white/10 hover:bg-brand-card/80',
    outline: 'border border-brand-primary text-brand-primary hover:bg-brand-primary/10',
    ghost: 'text-brand-muted hover:text-white',
  };

  return (
    <button 
      className={cn(
        'px-6 py-3 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : children}
    </button>
  );
};

const Card = ({ children, className, onClick, ...props }: { children: React.ReactNode; className?: string; onClick?: () => void; [key: string]: any }) => (
  <div 
    onClick={onClick}
    className={cn('glass rounded-3xl p-5 relative overflow-hidden transition-all', onClick && 'cursor-pointer active:scale-[0.98]', className)}
    {...props}
  >
    {children}
  </div>
);

const Badge = ({ children, variant = 'default', className, ...props }: { children: React.ReactNode; variant?: 'default' | 'success' | 'alert'; className?: string; [key: string]: any }) => {
  const variants = {
    default: 'bg-white/10 text-brand-muted',
    success: 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30',
    alert: 'bg-red-500/20 text-red-400 border border-red-500/30'
  };
  return (
    <span className={cn('px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider', variants[variant], className)} {...props}>
      {children}
    </span>
  );
};

// --- Main App ---

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('HOME');
  const [vault, setVault] = useState<SavedAlibi[]>(INITIAL_VAULT);
  const [currentResult, setCurrentResult] = useState<AlibiResult | null>(null);
  const [selectedAlibi, setSelectedAlibi] = useState<SavedAlibi | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Profile & Onboarding State
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [userName, setUserName] = useState('');
  const [tempName, setTempName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('Felix');
  const avatarOptions = ['Felix', 'Aneka', 'Caleb', 'Elsa', 'Jude', 'Sasha'];

  const [queriesUsed, setQueriesUsed] = useState(0);
  const QUERY_LIMIT = 10;

  // Settings State
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(true);
  const [language, setLanguage] = useState('English (US)');
  const [showTonePicker, setShowTonePicker] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);

  // Generator State
  const [situation, setSituation] = useState('');
  const [audience, setAudience] = useState<Audience>('Friend');
  const [tone, setTone] = useState<Tone>('Casual');
  const [strength, setStrength] = useState<Strength>('Medium');

  const handleGenerate = async () => {
    if (!situation.trim()) return;
    if (queriesUsed >= QUERY_LIMIT) {
      setError('Daily query limit reached (10/10). Please try again tomorrow.');
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateAlibi(situation, audience, tone, strength);
      setQueriesUsed(prev => prev + 1);
      setCurrentResult(result);
      setActiveScreen('RESULT');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveToVault = () => {
    if (!currentResult) return;
    const newAlibi: SavedAlibi = {
      ...currentResult,
      id: Math.random().toString(36).substr(2, 9),
      title: situation.slice(0, 20) + (situation.length > 20 ? '...' : ''),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Finalized',
      category: 'General',
      tags: [audience, tone]
    };
    setVault([newAlibi, ...vault]);
    setActiveScreen('VAULT');
    // Reset generator
    setSituation('');
  };

  const deleteAlibi = (id: string) => {
    setVault(prev => prev.filter(a => a.id !== id));
    if (selectedAlibi?.id === id) {
      setActiveScreen('VAULT');
      setSelectedAlibi(null);
    }
  };

  const openAlibi = (alibi: SavedAlibi) => {
    setSelectedAlibi(alibi);
    setActiveScreen('VIEW_DETAIL');
  };

  return (
    <div className="flex justify-center min-h-screen bg-transparent text-white font-sans">
      {/* Phone Container */}
      <div className="w-full max-w-md h-screen flex flex-col bg-[#0a121e]/80 backdrop-blur-3xl border-x border-white/5 relative overflow-hidden shadow-2xl">
        
        <AnimatePresence mode="wait">
          {!isOnboarded ? (
            <motion.div 
              key="onboarding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex-1 flex flex-col p-8 justify-center space-y-10"
            >
              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-brand-primary rounded-3xl mx-auto flex items-center justify-center secure-glow mb-6">
                  <Shield className="w-10 h-10 text-brand-bg" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight">Identity Setup</h1>
                <p className="text-brand-muted">Establish your secure profile for the vault.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-muted ml-2">Display Name</label>
                  <input 
                    type="text" 
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full bg-brand-card border border-white/10 rounded-2xl p-4 text-lg focus:outline-none focus:border-brand-primary transition-all"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-muted ml-2">Choose Avatar</label>
                  <div className="grid grid-cols-3 gap-4">
                    {avatarOptions.map(seed => (
                      <button 
                        key={seed}
                        onClick={() => setSelectedAvatar(seed)}
                        className={cn(
                          "aspect-square rounded-2xl overflow-hidden border-2 transition-all p-1",
                          selectedAvatar === seed ? "border-brand-primary bg-brand-primary/10 shadow-lg shadow-brand-primary/20" : "border-white/5 bg-white/5 hover:border-white/20"
                        )}
                      >
                        <img 
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`} 
                          alt="Avatar" 
                          className="w-full h-full object-cover" 
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button 
                className="w-full h-16 text-xl" 
                onClick={() => {
                  if (tempName.trim()) {
                    setUserName(tempName);
                    setIsOnboarded(true);
                  }
                }}
                disabled={!tempName.trim()}
              >
                Create Profile
              </Button>
            </motion.div>
          ) : (
            <>
              {/* Header */}
              <header className="px-6 py-4 flex items-center justify-between z-10 bg-[#030712]/50 backdrop-blur-md border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-brand-primary" />
                  <span className="font-bold text-xl tracking-tight">Alibi</span>
                </div>
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-brand-primary secure-glow cursor-pointer" onClick={() => setActiveScreen('SETTINGS')}>
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedAvatar}`} alt="Profile" className="w-full h-full object-cover" />
                </div>
              </header>

              {/* Content Area */}
              <main className="flex-1 overflow-y-auto px-6 pb-24 custom-scrollbar relative">
                <AnimatePresence mode="wait">
                  
                  {activeScreen === 'HOME' && (
                    <motion.div 
                      key="home"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-8 py-6"
                    >
                      <div>
                        <p className="text-brand-muted text-xs uppercase tracking-[0.2em] font-semibold mb-1">Welcome Back</p>
                        <h1 className="text-4xl font-bold">Good evening, {userName.split(' ')[0]}</h1>
                      </div>

                <Card 
                  className="bg-brand-primary/10 border-brand-primary/20 p-8 group relative"
                  onClick={() => setActiveScreen('GENERATOR')}
                >
                  <div className="absolute top-4 right-4 text-brand-primary opacity-50 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                  <div className="w-14 h-14 bg-brand-primary rounded-2xl flex items-center justify-center mb-6 secure-glow">
                    <Sparkles className="w-8 h-8 text-brand-bg" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Create new explanation</h2>
                  <p className="text-brand-muted leading-relaxed">
                    Craft a discreet and professional justification for any situation.
                  </p>
                </Card>

                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Recent</h3>
                    <button className="text-brand-primary text-xs font-bold uppercase tracking-wider" onClick={() => setActiveScreen('VAULT')}>View All</button>
                  </div>
                  <div className="space-y-4">
                    {vault.slice(0, 3).map(item => (
                      <Card key={item.id} className="p-4 flex items-center gap-4 group" onClick={() => openAlibi(item)}>
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-brand-primary/10 transition-colors">
                          <Clock className="w-6 h-6 text-brand-muted group-hover:text-brand-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold">{item.title}</h4>
                          <p className="text-xs text-brand-muted">{item.date} • {item.status}</p>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                      </Card>
                    ))}
                  </div>
                </section>

                <Card className="p-6 border-dashed border-white/20 bg-transparent flex flex-col items-center text-center space-y-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-brand-muted" />
                  </div>
                  <div>
                    <h4 className="font-bold">Stealth Mode Active</h4>
                    <p className="text-xs text-brand-muted">Your vault is encrypted with bank-grade standards. No footprints left behind.</p>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeScreen === 'GENERATOR' && (
              <motion.div 
                key="generator"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-8 py-6"
              >
                <div>
                  <h1 className="text-3xl font-bold mb-2">What happened?</h1>
                  <p className="text-brand-muted">Our AI-driven protocol will craft a perfect response. Describe the core details.</p>
                </div>

                <div className="space-y-6">
                  <div className="relative group">
                    <textarea 
                      value={situation}
                      onChange={(e) => setSituation(e.target.value)}
                      placeholder="Describe your situation in your own words..."
                      className="w-full h-48 bg-brand-card/50 border border-white/10 rounded-3xl p-6 text-lg focus:outline-none focus:border-brand-primary transition-all resize-none placeholder:text-brand-muted/50"
                    />
                    <div className="absolute bottom-6 right-6 text-[10px] font-mono text-brand-muted tracking-widest uppercase opacity-50">
                      Secure Input Enabled
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-brand-muted text-sm font-semibold mb-2">
                       <User className="w-4 h-4" /> Audience
                    </div>
                    <select 
                      value={audience}
                      onChange={(e) => setAudience(e.target.value as Audience)}
                      className="w-full bg-brand-card/50 border border-white/10 rounded-2xl p-4 appearance-none focus:outline-none focus:border-brand-primary"
                    >
                      {['Friend', 'Boss', 'Parent', 'Teacher', 'Partner', 'Client'].map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-brand-muted text-sm font-semibold mb-2">
                       <Sparkles className="w-4 h-4" /> Tone
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(['Casual', 'Serious', 'Funny', 'Dramatic'] as Tone[]).map(t => (
                        <button
                          key={t}
                          onClick={() => setTone(t)}
                          className={cn(
                            'py-3 rounded-2xl border transition-all text-sm font-semibold',
                            tone === t ? 'bg-brand-primary border-brand-primary text-brand-bg' : 'border-white/10 bg-white/5 text-brand-muted hover:border-white/20'
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex flex-col items-center gap-4">
                  <div className="w-full flex justify-between items-center px-2">
                    <span className="text-xs text-brand-muted font-bold uppercase tracking-wider">Daily Usage</span>
                    <span className={cn(
                      "text-xs font-bold",
                      queriesUsed >= QUERY_LIMIT ? "text-red-400" : "text-brand-primary"
                    )}>
                      {queriesUsed} / {QUERY_LIMIT} queries
                    </span>
                  </div>
                  <Button 
                    className="w-full h-16 rounded-2xl text-xl shadow-lg shadow-brand-primary/20"
                    onClick={handleGenerate}
                    isLoading={isGenerating}
                    disabled={queriesUsed >= QUERY_LIMIT}
                  >
                    <Sparkles className="w-6 h-6" />
                    {queriesUsed >= QUERY_LIMIT ? 'Limit Reached' : 'Generate'}
                  </Button>
                  <p className="text-[10px] text-brand-muted text-center uppercase tracking-wider opacity-60">
                    Al-generated responses may require manual adjustment.
                  </p>
                </div>
              </motion.div>
            )}

            {activeScreen === 'RESULT' && currentResult && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8 py-6"
              >
                <div>
                  <h1 className="text-3xl font-bold mb-2">Your Explanation</h1>
                  <p className="text-brand-muted">Generated narrative based on your provided parameters.</p>
                </div>

                <Card className="p-6 bg-brand-primary/5 border-brand-primary/20 relative">
                  <Badge variant="success" className="absolute top-4 left-4">Confidential</Badge>
                  <button className="absolute top-4 right-4 text-brand-muted hover:text-white" onClick={() => navigator.clipboard.writeText(currentResult.excuse)}>
                    <Copy className="w-5 h-5" />
                  </button>
                  <p className="mt-8 text-xl leading-relaxed italic text-white/90">
                    "{currentResult.excuse}"
                  </p>
                </Card>

                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-xl font-bold">
                    <Zap className="w-5 h-5 text-brand-primary" /> Timeline Verification
                  </div>
                  <div className="space-y-0 relative pl-6 border-l border-dashed border-brand-primary ml-2">
                    {currentResult.timeline.map((step, idx) => (
                      <div key={idx} className="relative pb-6 last:pb-0">
                        <div className="absolute -left-[30px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-primary border-2 border-brand-bg shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
                        <p className="text-sm text-brand-muted font-medium">{step}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-xl font-bold">
                    <AlertCircle className="w-5 h-5 text-brand-primary" /> Follow-up Preparation
                  </div>
                  <div className="space-y-3">
                    {currentResult.followups.map((f, idx) => (
                      <details key={idx} className="group glass rounded-2xl overflow-hidden">
                        <summary className="p-4 flex items-center justify-between cursor-pointer list-none font-semibold group-open:text-brand-primary transition-colors">
                          {f.question}
                          <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                        </summary>
                        <div className="p-4 pt-0 text-sm text-brand-muted leading-relaxed">
                          {f.answer}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>

                <div className="pt-4 space-y-3">
                  <Button className="w-full" onClick={saveToVault}>
                    <Lock className="w-5 h-5" /> Save to Vault
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="secondary" onClick={() => setActiveScreen('GENERATOR')}>
                      <RefreshCw className="w-5 h-5" /> Regenerate
                    </Button>
                    <Button variant="secondary" onClick={() => handleGenerate()}>
                      <Sparkles className="w-5 h-5" /> Simplify
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeScreen === 'VAULT' && (
              <motion.div 
                key="vault"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8 py-6"
              >
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold">Vault</h1>
                  <Badge variant="success">Secured</Badge>
                </div>

                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted group-focus-within:text-brand-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search saved alibis..."
                    className="w-full bg-brand-card/50 border border-white/10 rounded-2xl p-4 pl-12 focus:outline-none focus:border-brand-primary transition-all"
                  />
                </div>

                <div className="space-y-4">
                  {vault.map(item => (
                    <Card key={item.id} className="p-6 space-y-4" onClick={() => openAlibi(item)}>
                      <div className="flex justify-between items-start">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center",
                          item.category === 'Work' || item.tags.includes('Boss') ? "bg-blue-500/10 text-blue-400" : "bg-orange-500/10 text-orange-400"
                        )}>
                          {item.category === 'Work' || item.tags.includes('Boss') ? <Briefcase className="w-6 h-6" /> : <Utensils className="w-6 h-6" />}
                        </div>
                        <p className="text-xs text-brand-muted">{item.date}</p>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold mb-1">{item.title}</h3>
                        <p className="text-sm text-brand-muted line-clamp-2">{item.excuse}</p>
                      </div>
                      <div className="flex gap-2">
                        {item.tags.map(tag => (
                          <Badge key={tag}>{tag}</Badge>
                        ))}
                      </div>
                    </Card>
                  ))}
                  
                  <Card 
                    className="p-10 border-dashed border-white/20 bg-transparent flex flex-col items-center justify-center gap-3 text-brand-muted"
                    onClick={() => setActiveScreen('GENERATOR')}
                  >
                    <Plus className="w-8 h-8" />
                    <p className="font-semibold">Store new record</p>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeScreen === 'VIEW_DETAIL' && selectedAlibi && (
              <motion.div 
                key="detail"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8 py-6"
              >
                 <div className="flex items-center gap-4">
                    <button onClick={() => setActiveScreen('VAULT')} className="p-2 hover:bg-white/5 rounded-full">
                      <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>
                    <h1 className="text-3xl font-bold truncate">{selectedAlibi.title}</h1>
                 </div>

                 <Card className="p-6">
                    <p className="text-lg italic leading-relaxed">"{selectedAlibi.excuse}"</p>
                 </Card>

                 {selectedAlibi.timeline.length > 0 && (
                   <section className="space-y-4">
                      <h3 className="text-xl font-bold">Timeline</h3>
                      <div className="space-y-0 relative pl-6 border-l border-dashed border-brand-primary ml-2">
                        {selectedAlibi.timeline.map((step, idx) => (
                          <div key={idx} className="relative pb-6 last:pb-0">
                            <div className="absolute -left-[30px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-primary" />
                            <p className="text-sm text-brand-muted">{step}</p>
                          </div>
                        ))}
                      </div>
                   </section>
                 )}

                 <div className="pt-4 flex flex-col gap-4">
                    <Button variant="outline" className="w-full text-red-400 border-red-500/30 hover:bg-red-500/10" onClick={() => deleteAlibi(selectedAlibi.id)}>
                      Delete Record
                    </Button>
                    <Button className="w-full" onClick={() => navigator.clipboard.writeText(selectedAlibi.excuse)}>
                      Copy to Clipboard
                    </Button>
                 </div>
              </motion.div>
            )}

            {activeScreen === 'SETTINGS' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="space-y-8 py-6"
              >
                <h1 className="text-3xl font-bold">Settings</h1>

                <Card className="p-6 flex items-center gap-4 bg-gradient-to-br from-brand-primary/20 to-transparent border-brand-primary/20">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-brand-primary shadow-lg shadow-brand-primary/20">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedAvatar}`} alt="Profile" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{userName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={queriesUsed >= QUERY_LIMIT ? "alert" : "success"}>
                        {queriesUsed}/{QUERY_LIMIT} Daily Queries
                      </Badge>
                    </div>
                  </div>
                </Card>

                <div className="space-y-6">
                  <section>
                    <p className="text-brand-muted text-[10px] uppercase font-bold tracking-widest mb-4 ml-2">Preferences</p>
                    <div className="space-y-2">
                      <button 
                        onClick={() => setShowTonePicker(!showTonePicker)}
                        className="w-full glass p-4 rounded-2xl flex items-center justify-between hover:bg-white/5 active:scale-95 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <Zap className="w-5 h-5 text-brand-muted" />
                          <div className="text-left">
                            <p className="font-semibold">Default Tone</p>
                            <p className="text-xs text-brand-muted">{tone}</p>
                          </div>
                        </div>
                        <ChevronRight className={cn("w-5 h-5 text-brand-muted transition-transform", showTonePicker && "rotate-90")} />
                      </button>
                      {showTonePicker && (
                        <div className="glass mx-2 p-2 rounded-xl grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-4">
                          {(['Casual', 'Serious', 'Funny', 'Dramatic'] as Tone[]).map(t => (
                            <button
                              key={t}
                              onClick={() => { setTone(t); setShowTonePicker(false); }}
                              className={cn(
                                "p-2 rounded-lg text-xs font-bold transition-colors",
                                tone === t ? "bg-brand-primary text-brand-bg" : "hover:bg-white/5"
                              )}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      )}

                      <button 
                         onClick={() => setShowLangPicker(!showLangPicker)}
                         className="w-full glass p-4 rounded-2xl flex items-center justify-between hover:bg-white/5 active:scale-95 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <Globe className="w-5 h-5 text-brand-muted" />
                          <div className="text-left">
                            <p className="font-semibold">Language</p>
                            <p className="text-xs text-brand-muted">{language}</p>
                          </div>
                        </div>
                        <ChevronRight className={cn("w-5 h-5 text-brand-muted transition-transform", showLangPicker && "rotate-90")} />
                      </button>
                      {showLangPicker && (
                        <div className="glass mx-2 p-2 rounded-xl space-y-1 animate-in fade-in slide-in-from-top-4">
                          {['English (US)', 'English (UK)', 'Spanish', 'French', 'German'].map(l => (
                            <button
                              key={l}
                              onClick={() => { setLanguage(l); setShowLangPicker(false); }}
                              className={cn(
                                "w-full p-3 rounded-lg text-left text-xs font-bold transition-colors",
                                language === l ? "bg-brand-primary text-brand-bg" : "hover:bg-white/5"
                              )}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>

                  <section>
                    <p className="text-brand-muted text-[10px] uppercase font-bold tracking-widest mb-4 ml-2">Security</p>
                    <div className="space-y-2">
                       <div className="glass p-4 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Bell className="w-5 h-5 text-brand-muted" />
                          <p className="font-semibold">Notifications</p>
                        </div>
                        <button 
                          onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-colors duration-200",
                            notificationsEnabled ? "bg-brand-primary" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-brand-bg rounded-full transition-all duration-200",
                            notificationsEnabled ? "right-1" : "left-1"
                          )} />
                        </button>
                      </div>
                      <div className="glass p-4 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Moon className="w-5 h-5 text-brand-muted" />
                          <p className="font-semibold">Dark Mode</p>
                        </div>
                        <button 
                          onClick={() => setDarkModeEnabled(!darkModeEnabled)}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-colors duration-200",
                            darkModeEnabled ? "bg-brand-primary" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-brand-bg rounded-full transition-all duration-200",
                            darkModeEnabled ? "right-1" : "left-1"
                          )} />
                        </button>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="text-center pt-8 opacity-50">
                   <p className="text-[10px] font-mono tracking-widest uppercase">Alibi V2.4.12</p>
                   <p className="text-[8px]">Digital Sanctuary Engineering © 2024</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* Bottom Nav */}
        <nav className="absolute bottom-0 left-0 right-0 h-20 glass border-t-0 rounded-t-[40px] flex items-center justify-around px-8 z-20">
          <button 
            onClick={() => setActiveScreen('HOME')}
            className={cn('flex flex-col items-center gap-1 transition-colors', activeScreen === 'HOME' ? 'text-brand-primary' : 'text-brand-muted hover:text-white')}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
          </button>
          <button 
            onClick={() => setActiveScreen('VAULT')}
            className={cn('flex flex-col items-center gap-1 transition-colors', activeScreen === 'VAULT' ? 'text-brand-primary' : 'text-brand-muted hover:text-white')}
          >
            <Lock className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Vault</span>
          </button>
          <button 
            onClick={() => setActiveScreen('SETTINGS')}
            className={cn('flex flex-col items-center gap-1 transition-colors', activeScreen === 'SETTINGS' ? 'text-brand-primary' : 'text-brand-muted hover:text-white')}
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Settings</span>
          </button>

          {/* Floating Action Button */}
          <button 
            onClick={() => setActiveScreen('GENERATOR')}
            className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 bg-brand-primary rounded-2xl shadow-xl shadow-brand-primary/40 flex items-center justify-center active:scale-95 transition-all"
          >
            <Plus className="w-8 h-8 text-brand-bg stroke-[3]" />
          </button>
        </nav>

        {/* Error Toast */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="absolute bottom-32 left-6 right-6 p-4 bg-red-500 text-white rounded-2xl flex items-center gap-3 shadow-xl z-50"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-semibold">{error}</p>
              <button className="ml-auto" onClick={() => setError(null)}>
                <RefreshCw className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )}
  </AnimatePresence>
</div>
</div>
);
}
