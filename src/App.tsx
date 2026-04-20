/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Users, 
  ShoppingBag, 
  Play, 
  Home, 
  TrendingUp, 
  DollarSign, 
  Shield, 
  Star,
  ChevronRight,
  ArrowRight,
  Settings,
  History
} from 'lucide-react';
import { Player, Team, Screen, Position } from './types';
import { INITIAL_USER_TEAM_PLAYERS, INITIAL_MARKET_PLAYERS, OPPONENT_TEAMS } from './constants';
import { FootballGame } from './components/FootballGame';

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [balance, setBalance] = useState(25000);
  const [myTeam, setMyTeam] = useState<Team>({
    id: 'user-team',
    name: 'Dream Team FC',
    players: INITIAL_USER_TEAM_PLAYERS,
    formation: '4-3-3',
    budget: 25000,
    leaguePoints: 0,
    matchesPlayed: 0
  });
  const [marketPlayers, setMarketPlayers] = useState<Player[]>(INITIAL_MARKET_PLAYERS);
  const [lastMatchResult, setLastMatchResult] = useState<{ score: string; opponent: string } | null>(null);
  const [matchHistory, setMatchHistory] = useState<{ id: string; opponent: string; score: string; result: 'win' | 'draw' | 'loss'; date: string }[]>([]);

  // Match State
  const [isMatchInProgress, setIsMatchInProgress] = useState(false);
  const [matchTime, setMatchTime] = useState(0);
  const [matchScore, setMatchScore] = useState({ home: 0, away: 0 });
  const [matchOpponent, setMatchOpponent] = useState('');
  const [matchEvents, setMatchEvents] = useState<string[]>([]);
  const [tactic, setTactic] = useState<'balanced' | 'attack' | 'defend'>('balanced');
  const [matchMode, setMatchMode] = useState<'sim' | 'play'>('play');

  const teamRating = useMemo(() => {
    const avg = myTeam.players.reduce((sum, p) => sum + p.rating, 0) / myTeam.players.length;
    return Math.round(avg);
  }, [myTeam.players]);

  const buyPlayer = (player: Player) => {
    if (balance >= player.price) {
      setBalance(prev => prev - player.price);
      setMyTeam(prev => ({
        ...prev,
        players: [...prev.players, player]
      }));
      setMarketPlayers(prev => prev.filter(p => p.id !== player.id));
    }
  };

  const startMatch = () => {
    const opponent = OPPONENT_TEAMS[Math.floor(Math.random() * OPPONENT_TEAMS.length)];
    setMatchOpponent(opponent);
    setMatchScore({ home: 0, away: 0 });
    setMatchTime(0);
    setMatchEvents(['O\'yin boshlandi!']);
    setIsMatchInProgress(true);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMatchInProgress && matchTime < 90 && matchMode === 'sim') {
      interval = setInterval(() => {
        setMatchTime(prev => {
          const nextTime = Math.min(90, prev + 10);
          
          if (nextTime === 50) {
            setMatchEvents(e => [`--- 1-Taym Yakunlandi ---`, ...e.slice(0, 4)]);
          }

          let scoreAdded = false;
          let h = matchScore.home;
          let a = matchScore.away;

          if (Math.random() > 0.7) {
            const isHome = tactic === 'attack' ? Math.random() > 0.4 : tactic === 'defend' ? Math.random() > 0.8 : Math.random() > 0.6;
            if (isHome) {
              setMatchScore(s => { h = s.home + 1; return { ...s, home: s.home + 1 }; });
              setMatchEvents(e => [`${nextTime}' GOL! ${myTeam.name}!`, ...e.slice(0, 4)]);
            } else {
              setMatchScore(s => { a = s.away + 1; return { ...s, away: s.away + 1 }; });
              setMatchEvents(e => [`${nextTime}' Gol... ${matchOpponent}`, ...e.slice(0, 4)]);
            }
            scoreAdded = true;
          } else {
             const randomEvents = ["Hujum!", "Seyv!", "Sariq kartochka!", "Ofsayd", "Burchak zarbasi"];
             const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
             setMatchEvents(e => [`${nextTime}' ${event}`, ...e.slice(0, 4)]);
          }

          if (nextTime >= 90) {
            clearInterval(interval);
            // Small delay to ensure state updates are seen
            setTimeout(() => {
              finishMatch(h, a);
            }, 500);
          }
          return nextTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isMatchInProgress, matchTime, tactic, matchOpponent, matchMode]);

  const finishMatch = (home: number, away: number) => {
    setIsMatchInProgress(false);
    const result = home > away ? 'win' : home === away ? 'draw' : 'loss';
    const newResult = { score: `${home} - ${away}`, opponent: matchOpponent };
    setLastMatchResult(newResult);
    
    setMatchHistory(prev => [
      { 
        id: Math.random().toString(36).substr(2, 9), 
        opponent: matchOpponent, 
        score: newResult.score, 
        result, 
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }, 
      ...prev 
    ]);

    setMyTeam(prev => ({
      ...prev,
      matchesPlayed: prev.matchesPlayed + 1,
      leaguePoints: prev.leaguePoints + (home > away ? 3 : home === away ? 1 : 0)
    }));
    
    // Increased rewards
    if (home > away) setBalance(prev => prev + 15000);
    else if (home === away) setBalance(prev => prev + 6000);
    else setBalance(prev => prev + 1500);

    setTimeout(() => {
      setScreen('dashboard');
      setMatchTime(0);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden gradient-mesh">
      {/* Header */}
      <header className="p-6 flex justify-between items-center bg-gradient-to-r from-[#111827] to-[#1e293b] border-b border-white/10 z-10 shrink-0">
        <div>
          <h1 className="text-2xl font-black tracking-widest flex items-center gap-2">
            <span className="text-brand-primary">DLS</span> <span className="text-white">26</span>
          </h1>
          <p className="text-[10px] uppercase font-bold text-text-dim tracking-[0.2em]">{myTeam.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <div className="bg-black/40 px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 text-brand-primary font-bold text-xs">
              <span className="text-brand-primary">🟡</span>
              <span>{balance.toLocaleString()}</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-text-dim text-[9px] font-bold uppercase tracking-wider">
              <Star size={8} className="fill-brand-blue text-brand-blue" />
              <span>Lv. 24</span>
            </div>
          </div>
          <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors border border-white/10">
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32 px-6">
        <AnimatePresence mode="wait">
          {screen === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6 pt-4"
            >
              {/* Home Banner */}
              <div 
                className="relative overflow-hidden h-56 rounded-[32px] flex flex-col justify-center items-center p-8 shadow-2xl"
                style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%)' }}
              >
                <div className="absolute inset-0 opacity-20 football-field" />
                <div className="flex items-center justify-around w-full relative z-10 mb-4">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-3xl mb-2 backdrop-blur-sm border border-white/10">🇺🇿</div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-dim">Uzbek FC</p>
                  </div>
                  <div className="text-4xl font-black italic opacity-30 tracking-widest">VS</div>
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-3xl mb-2 backdrop-blur-sm border border-white/10">🇦🇷</div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-dim">Argentina</p>
                  </div>
                </div>
                <button 
                  onClick={() => setScreen('match')}
                  className="btn-primary relative z-10 px-8 py-3 text-sm"
                >
                  O'yinni Boshlash
                </button>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setScreen('team')}
                  className="card-brutalist hover:bg-white/10 group flex flex-col items-center justify-center gap-3 h-32"
                >
                  <Users size={28} className="text-brand-blue" />
                  <span className="font-bold uppercase tracking-tight text-xs">Mening Jamoam</span>
                </button>
                <button 
                  onClick={() => setScreen('market')}
                  className="card-brutalist hover:bg-white/10 group flex flex-col items-center justify-center gap-3 h-32"
                >
                  <ShoppingBag size={28} className="text-brand-primary" />
                  <span className="font-bold uppercase tracking-tight text-xs">Transfer Bozor</span>
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                <button 
                  onClick={() => setScreen('history')}
                  className="bg-white/5 border border-white/5 rounded-2xl p-3 flex flex-col items-center hover:bg-white/10 transition-colors"
                >
                  <span className="text-[9px] text-text-dim uppercase font-black tracking-widest mb-1">Tarix</span>
                  <span className="text-xl font-bold">{myTeam.matchesPlayed}</span>
                </button>
                <div className="bg-white/5 border border-white/5 rounded-2xl p-3 flex flex-col items-center">
                  <span className="text-[9px] text-text-dim uppercase font-black tracking-widest mb-1">Rating</span>
                  <span className="text-xl font-bold text-brand-blue">{teamRating}</span>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl p-3 flex flex-col items-center">
                  <span className="text-[9px] text-text-dim uppercase font-black tracking-widest mb-1">Ochko</span>
                  <span className="text-xl font-bold text-brand-primary">{myTeam.leaguePoints}</span>
                </div>
              </div>

              {/* Top Players Preview */}
              <div className="space-y-3">
                 <h3 className="text-[10px] font-black uppercase text-brand-primary tracking-[0.3em] px-2 flex justify-between items-center">
                    Bizning Yulduzlar
                    <ChevronRight size={14} className="text-text-dim" />
                 </h3>
                 <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 px-1">
                    {myTeam.players.sort((a, b) => b.rating - a.rating).slice(0, 4).map(p => (
                       <div key={p.id} className="shrink-0 w-28 bg-white/5 border border-white/5 rounded-2xl p-2 text-center group hover:border-brand-primary/40 transition-all">
                          <div className="w-20 h-20 mx-auto rounded-xl overflow-hidden mb-2 border border-white/10 group-hover:scale-105 transition-transform">
                             <img 
                                src={p.image || `https://picsum.photos/seed/${p.name}/100`} 
                                alt={p.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                             />
                          </div>
                          <p className="text-[10px] font-black uppercase truncate">{p.name}</p>
                          <p className="text-[8px] font-bold text-brand-primary italic">RTG {p.rating}</p>
                       </div>
                    ))}
                 </div>
              </div>

              {/* Feed */}
              {lastMatchResult && (
                <div className="card" style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px' }}>
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black bg-white/10 px-2 py-1 uppercase opacity-60">Last Match</span>
                      <span className="text-[10px] text-brand-primary font-bold uppercase tracking-widest">Victory</span>
                   </div>
                   <div className="flex justify-between items-baseline">
                      <span className="text-lg font-bold">{myTeam.name}</span>
                      <span className="text-2xl font-black italic text-brand-primary">{lastMatchResult.score}</span>
                      <span className="text-lg font-bold">{lastMatchResult.opponent}</span>
                   </div>
                </div>
              )}
            </motion.div>
          )}

          {screen === 'team' && (
            <motion.div
              key="team"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6 pt-4 pb-24"
            >
              <div className="flex justify-between items-center px-2">
                <h2 className="text-2xl font-black italic tracking-tighter uppercase">Asosiy Tarkib</h2>
                <div className="text-right">
                  <span className="block text-xs font-black text-brand-primary uppercase">Rating: {teamRating}</span>
                  <span className="text-[10px] font-bold text-text-dim uppercase tracking-widest">Formation: {myTeam.formation}</span>
                </div>
              </div>

              {/* Formation Pitch Preview */}
              <div className="relative h-48 bg-[#064e3b] rounded-[32px] border-4 border-white/5 overflow-hidden shadow-inner p-4 flex flex-col justify-between">
                 <div className="absolute inset-0 football-field opacity-20" />
                 
                 {/* FW */}
                 <div className="flex justify-center gap-8 relative z-10">
                    {myTeam.players.filter(p => p.position === 'FW').slice(0, 3).map(p => (
                       <div key={p.id} className="w-8 h-8 rounded-full border-2 border-brand-primary bg-black/60 flex items-center justify-center text-[10px] font-black italic text-brand-primary shadow-lg shadow-brand-primary/20">{p.rating}</div>
                    ))}
                 </div>
                 
                 {/* MF */}
                 <div className="flex justify-center gap-12 relative z-10">
                    {myTeam.players.filter(p => p.position === 'MF').slice(0, 3).map(p => (
                       <div key={p.id} className="w-8 h-8 rounded-full border-2 border-brand-blue bg-black/60 flex items-center justify-center text-[10px] font-black italic text-brand-blue shadow-lg shadow-brand-blue/20">{p.rating}</div>
                    ))}
                 </div>
                 
                 {/* DF */}
                 <div className="flex justify-center gap-6 relative z-10">
                    {myTeam.players.filter(p => p.position === 'DF').slice(0, 4).map(p => (
                       <div key={p.id} className="w-8 h-8 rounded-full border-2 border-white/40 bg-black/60 flex items-center justify-center text-[10px] font-black italic text-white shadow-lg">{p.rating}</div>
                    ))}
                 </div>
                 
                 {/* GK */}
                 <div className="flex justify-center relative z-10">
                    {myTeam.players.filter(p => p.position === 'GK').slice(0, 1).map(p => (
                       <div key={p.id} className="w-8 h-8 rounded-full border-2 border-emerald-400 bg-black/60 flex items-center justify-center text-[10px] font-black italic text-emerald-400 shadow-lg">{p.rating}</div>
                    ))}
                 </div>
              </div>
              
              <div className="space-y-8">
                {['GK', 'DF', 'MF', 'FW'].map((pos) => (
                  <div key={pos} className="space-y-3">
                    <div className="flex items-center gap-3 px-2">
                      <div className="h-[1px] flex-1 bg-white/10" />
                      <h3 className="text-[10px] font-black uppercase text-brand-blue tracking-[0.3em]">{pos}</h3>
                      <div className="h-[1px] flex-1 bg-white/10" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 px-2">
                      {myTeam.players.filter(p => p.position === pos).map(player => (
                        <div key={player.id} className="relative bg-white/5 border border-white/5 rounded-2xl p-3 flex gap-3 items-center backdrop-blur-sm group hover:border-brand-primary/30 transition-all overflow-hidden">
                           <div className="absolute top-0 right-0 p-1 opacity-20 group-hover:opacity-100 transition-opacity">
                             <div className="text-[8px] font-black italic text-brand-primary">{player.rating}</div>
                           </div>
                           <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/40 border border-white/10 shrink-0">
                             <img 
                               src={player.image || `https://picsum.photos/seed/${player.name}/100`} 
                               alt={player.name}
                               className="w-full h-full object-cover"
                               referrerPolicy="no-referrer"
                             />
                           </div>
                           <div className="min-w-0">
                             <p className="text-xs font-black uppercase truncate text-white">{player.name}</p>
                             <p className="text-[8px] font-bold text-text-dim uppercase tracking-wider">{player.nationality}</p>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {screen === 'market' && (
            <motion.div
              key="market"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6 pt-4 pb-24"
            >
              <div className="flex flex-col gap-4 px-2">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black italic tracking-tighter uppercase">Transfer Bozor</h2>
                  <div className="flex items-center gap-1.5 bg-brand-primary/10 px-3 py-1 rounded-full text-brand-primary font-bold">
                    <span className="text-sm">🟡</span>
                    <span>{balance.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-brand-blue/10 to-transparent p-4 rounded-2xl border border-white/5">
                   <p className="text-[10px] font-black uppercase text-brand-blue tracking-[0.2em] mb-1">Mablag'ni Ko'paytirish</p>
                   <p className="text-xs text-text-dim">O'yinlarda g'alaba qozonib ko'proq tanga yig'ing!</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 px-2">
                {marketPlayers.map(player => (
                  <div key={player.id} className="card-brutalist flex justify-between items-center hover:bg-white/10 group border-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <div className="w-16 h-16 bg-black/40 rounded-2xl overflow-hidden border border-white/5 group-hover:border-brand-primary/50 transition-colors">
                           <img 
                              src={player.image || `https://picsum.photos/seed/${player.name}/120`} 
                              alt={player.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                           />
                        </div>
                        <div className="absolute -top-1 -left-1 bg-brand-primary text-black text-[9px] font-black px-1.5 rounded-md italic shadow-lg">
                           {player.rating}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold uppercase tracking-tight text-xs text-white truncate w-32">{player.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                           <span className="text-[8px] font-black text-brand-blue uppercase">{player.position}</span>
                           <span className="w-1 h-1 bg-white/20 rounded-full" />
                           <span className="text-[8px] text-text-dim font-bold uppercase tracking-wider">{player.nationality}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => buyPlayer(player)}
                      disabled={balance < player.price}
                      className={`h-10 px-5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${
                         balance >= player.price 
                         ? 'bg-brand-primary text-black shadow-lg shadow-brand-primary/20 hover:scale-105 active:scale-95' 
                         : 'bg-white/5 text-white/20 cursor-not-allowed'
                      }`}
                    >
                      {player.price.toLocaleString()}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {screen === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 pt-4 pb-24"
            >
              <div className="flex flex-col gap-1 px-2">
                 <h2 className="text-2xl font-black italic tracking-tighter uppercase">O'yinlar Tarixi</h2>
                 <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">Oxirgi natijalar va statistika</p>
              </div>

              <div className="space-y-3 px-2">
                 {matchHistory.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                       <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/5 opacity-50">
                          <Play size={24} className="text-text-dim" />
                       </div>
                       <p className="text-text-dim text-xs font-bold uppercase tracking-widest">Hali o'yin o'tkazilmadi</p>
                       <button 
                          onClick={() => setScreen('match')}
                          className="btn-primary"
                       >
                          Match Boshlash
                       </button>
                    </div>
                 ) : (
                    matchHistory.map(match => (
                       <div key={match.id} className="card-brutalist border-white/10 flex justify-between items-center group overflow-hidden">
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                             match.result === 'win' ? 'bg-emerald-500' : match.result === 'draw' ? 'bg-brand-primary' : 'bg-red-500'
                          }`} />
                          
                          <div className="flex flex-col gap-1 ml-2">
                             <div className="flex items-center gap-2">
                                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                                   match.result === 'win' ? 'bg-emerald-500/10 text-emerald-500' : match.result === 'draw' ? 'bg-brand-primary/10 text-brand-primary' : 'bg-red-500/10 text-red-500'
                                }`}>
                                   {match.result === 'win' ? 'G\'alaba' : match.result === 'draw' ? 'Durang' : 'Mag\'lubiyat'}
                                </span>
                                <span className="text-[8px] font-bold text-text-dim uppercase">{match.date}</span>
                             </div>
                             <h4 className="font-bold uppercase tracking-tight text-sm">
                                <span className="text-white">{myTeam.name}</span>
                                <span className="mx-2 text-text-dim opacity-50">vs</span>
                                <span className="text-white">{match.opponent}</span>
                             </h4>
                          </div>

                          <div className="text-right pr-2">
                             <div className="text-xl font-black italic tracking-tighter text-brand-primary">
                                {match.score}
                             </div>
                          </div>
                       </div>
                    ))
                 )}
              </div>
            </motion.div>
          )}

          {screen === 'match' && (
            <motion.div
              key="match"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 bg-[#0a0e14] overflow-hidden flex flex-col"
            >
              {!isMatchInProgress && matchTime === 0 ? (
                <div className="p-8 flex-1 flex flex-col justify-center items-center gap-10 text-center">
                  <div className="space-y-4">
                      <span className="text-brand-blue font-black uppercase tracking-[0.4em] text-xs">O'yinga Tayyorgarlik</span>
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-20 h-20 bg-white/5 border border-brand-primary/30 rounded-full flex items-center justify-center p-4">
                              <Shield size={48} className="text-brand-primary" />
                            </div>
                            <span className="uppercase font-black text-sm tracking-widest">{myTeam.name}</span>
                        </div>
                        <div className="text-5xl font-black italic opacity-10 tracking-widest">VS</div>
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-20 h-20 bg-white/5 border border-white/5 rounded-full flex items-center justify-center p-4">
                              <Shield size={48} className="text-white/10" />
                            </div>
                            <span className="uppercase font-black text-sm tracking-widest text-text-dim">Opponent</span>
                        </div>
                      </div>
                  </div>

                  <div className="w-full max-w-sm space-y-6">
                      <div className="bg-white/5 rounded-3xl p-6 border border-white/5 space-y-4">
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-text-dim">Rejimni Tanlang</h4>
                         <div className="grid grid-cols-2 gap-3">
                            <button 
                               onClick={() => setMatchMode('play')}
                               className={`py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${matchMode === 'play' ? 'bg-brand-blue border-brand-blue text-white' : 'bg-white/5 border-white/10 text-text-dim'}`}
                            >
                               O'ynash
                            </button>
                            <button 
                               onClick={() => setMatchMode('sim')}
                               className={`py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${matchMode === 'sim' ? 'bg-brand-blue border-brand-blue text-white' : 'bg-white/5 border-white/10 text-text-dim'}`}
                            >
                               Simulyatsiya
                            </button>
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <button 
                            onClick={startMatch}
                            className="btn-primary py-4 text-sm col-span-2 shadow-[0_15px_40px_rgba(251,192,45,0.3)]"
                        >
                            {matchMode === 'play' ? 'O\'yinni Boshlash' : 'Kick Off'}
                        </button>
                        <button 
                            onClick={() => setScreen('dashboard')}
                            className="text-text-dim uppercase font-black tracking-widest text-[10px] hover:text-white transition-colors col-span-2"
                        >
                            Bekor Qilish
                        </button>
                      </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col p-6">
                  {matchMode === 'play' && isMatchInProgress ? (
                    <div className="flex-1 flex flex-col justify-center">
                       <FootballGame 
                          homeTeamName={myTeam.name} 
                          awayTeamName={matchOpponent} 
                          onGameOver={(finalScore) => finishMatch(finalScore.home, finalScore.away)} 
                       />
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      {/* Scoreboard */}
                      <div className="bg-gradient-to-b from-brand-blue/20 to-transparent p-12 flex flex-col items-center gap-6">
                        <div className="text-brand-blue font-black text-xl mb-4 bg-black/40 px-4 py-1 rounded-full border border-white/10">
                          {matchTime}'
                        </div>
                        <div className="flex items-center justify-center gap-12 w-full max-w-lg">
                          <div className="text-center flex-1">
                            <Shield size={48} className="text-brand-primary mx-auto mb-2" />
                            <h3 className="uppercase font-black text-xs tracking-tighter truncate">{myTeam.name}</h3>
                          </div>
                          <div className="text-6xl font-black italic tracking-tighter flex gap-4">
                            <motion.span key={matchScore.home} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>{matchScore.home}</motion.span>
                            <span className="opacity-20">-</span>
                            <motion.span key={matchScore.away} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>{matchScore.away}</motion.span>
                          </div>
                          <div className="text-center flex-1">
                            <Shield size={48} className="text-white/10 mx-auto mb-2" />
                            <h3 className="uppercase font-black text-xs tracking-tighter truncate text-text-dim">{matchOpponent}</h3>
                          </div>
                        </div>
                      </div>

                      {/* Match Feed */}
                      <div className="flex-1 px-8 space-y-4 overflow-hidden">
                        <div className="h-48 bg-black/20 rounded-3xl border border-white/5 p-6 space-y-2 overflow-y-auto no-scrollbar mask-fade-top">
                          {matchEvents.map((event, i) => (
                            <motion.p 
                              initial={{ opacity: 0, x: -10 }} 
                              animate={{ opacity: 1, x: 0 }}
                              key={i} 
                              className={`text-sm font-bold ${i === 0 ? 'text-brand-primary' : 'text-text-dim'}`}
                            >
                              {event}
                            </motion.p>
                          ))}
                        </div>

                        {/* Tactics */}
                        <div className="space-y-4 pt-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-text-dim text-center">Taktika Boshqaruvi</h4>
                          <div className="grid grid-cols-3 gap-3">
                            {(['defend', 'balanced', 'attack'] as const).map((t) => (
                              <button
                                key={t}
                                onClick={() => setTactic(t)}
                                className={`py-3 px-2 rounded-2xl border text-[10px] font-black uppercase tracking-tighter transition-all ${
                                  tactic === t 
                                    ? 'bg-brand-blue border-brand-blue text-white shadow-lg' 
                                    : 'bg-white/5 border-white/10 text-text-dim hover:bg-white/10'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {matchTime >= 90 && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-8 bg-brand-primary text-black text-center font-black italic text-3xl uppercase tracking-tighter"
                        >
                          O'yin Tugadi!
                        </motion.div>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              <div className="h-24 bg-brand-primary text-black flex items-center justify-center overflow-hidden">
                 <div className="flex gap-8 whitespace-nowrap animate-marquee">
                    {[...Array(10)].map((_, i) => (
                      <span key={i} className="font-black italic uppercase tracking-tighter text-4xl opacity-80">
                        {matchTime < 90 ? 'Livestream • Season 2026 • Road to Glory • ' : 'Match Finished • Collect Rewards • Season 2026 • '}
                      </span>
                    ))}
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#0a0e14]/90 backdrop-blur-2xl border-t border-white/5 px-8 pt-4 pb-8 z-40 flex justify-between items-center">
        <NavButton 
          active={screen === 'dashboard'} 
          onClick={() => setScreen('dashboard')} 
          icon={<Home size={22} />} 
          label="Bosh Sahifa" 
        />
        <NavButton 
          active={screen === 'team'} 
          onClick={() => setScreen('team')} 
          icon={<Users size={22} />} 
          label="Jamoam" 
        />
        <button 
          onClick={() => setScreen('match')}
          className="relative -top-10 w-16 h-16 bg-brand-primary text-black rounded-full shadow-[0_10px_30px_rgba(251,192,45,0.4)] flex items-center justify-center active:scale-90 transition-transform border-4 border-[#0a0e14]"
        >
          <Play size={28} className="fill-current ml-1" />
        </button>
        <NavButton 
          active={screen === 'market'} 
          onClick={() => setScreen('market')} 
          icon={<ShoppingBag size={22} />} 
          label="Bozor" 
        />
        <NavButton 
          active={screen === 'history'} 
          onClick={() => setScreen('history')} 
          icon={<History size={22} />} 
          label="Tarix" 
        />
      </nav>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-brand-blue' : 'text-text-dim hover:text-white'}`}
    >
      <div className={`${active ? 'scale-110' : ''} transition-transform`}>
        {icon}
      </div>
      <span className="text-[9px] uppercase font-black tracking-widest">{label}</span>
      {active && <motion.div layoutId="nav-glow" className="absolute -bottom-6 w-10 h-1.5 bg-brand-blue rounded-t-full blur-[1px]" />}
    </button>
  );
}
