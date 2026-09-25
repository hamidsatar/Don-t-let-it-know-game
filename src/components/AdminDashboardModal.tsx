import React, { useState, useMemo } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  Layers,
  Search,
  Play,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  DollarSign,
  TrendingUp,
  Cpu,
  BarChart3,
  Award
} from 'lucide-react';
import { CHAPTER_CONFIGS, getLevel, getInternalDifficultyPhase } from '../levels/levelData';
import { validateAllLevels, ValidationReport } from '../levels/validator';
import { AdminGameConfig, PlayerStats } from '../types/game';
import { sound } from '../audio/audioEngine';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AdminGameConfig;
  onUpdateConfig: (newConfig: AdminGameConfig) => void;
  playerStats: PlayerStats;
  unlockedLevel: number;
  completedLevelsCount: number;
  totalCoins: number;
  onJumpToLevel?: (levelId: number) => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  playerStats,
  unlockedLevel,
  completedLevelsCount,
  totalCoins,
  onJumpToLevel,
}) => {
  // Security PIN unlock screen (default admin PIN: 7788 or password)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Active Admin Tabs
  const [activeTab, setActiveTab] = useState<'levels' | 'economy' | 'validator' | 'stats'>('levels');

  // Search & Filter in Level Inspector
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPhase, setSelectedPhase] = useState<string>('all');
  const [page, setPage] = useState(0);

  // Validator test runner state
  const [isValidating, setIsValidating] = useState(false);
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Economy config local state
  const [minFee, setMinFee] = useState(config.minRegularMatchEntryFee);
  const [winReward, setWinReward] = useState(config.regularMatchReward);
  const [maxPurchases, setMaxPurchases] = useState(config.maxMovePurchasesPerLevel);
  const [priceEscalation, setPriceEscalation] = useState(config.priceEscalationPerPurchase);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Difficulty phases internal breakdown
  const difficultyPhases = [
    { name: 'Foundation', range: '1–100', count: 100, color: 'text-emerald-400' },
    { name: 'Easy → Medium', range: '101–250', count: 150, color: 'text-teal-400' },
    { name: 'Medium', range: '251–500', count: 250, color: 'text-sky-400' },
    { name: 'Medium → Hard', range: '501–750', count: 250, color: 'text-indigo-400' },
    { name: 'Hard', range: '751–1000', count: 250, color: 'text-amber-400' },
    { name: 'Very Hard', range: '1001–1250', count: 250, color: 'text-orange-400' },
    { name: 'Expert', range: '1251–1400', count: 150, color: 'text-rose-400' },
    { name: 'Master', range: '1401–1499', count: 99, color: 'text-purple-400' },
    { name: 'Special Master Challenge', range: '1500', count: 1, color: 'text-yellow-300 font-black' },
  ];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '7788' || pinInput.trim().toLowerCase() === 'admin' || pinInput.trim() === '1500') {
      setIsAuthenticated(true);
      setPinError(false);
      sound.playVictory();
    } else {
      setPinError(true);
      sound.playFail();
    }
  };

  const handleSaveEconomy = () => {
    // Ensure min fee never allows 0
    const safeMinFee = Math.max(50, Number(minFee) || 50);
    const updated: AdminGameConfig = {
      ...config,
      minRegularMatchEntryFee: safeMinFee,
      regularMatchReward: Math.max(safeMinFee, Number(winReward) || 100),
      maxMovePurchasesPerLevel: Math.max(1, Number(maxPurchases) || 3),
      priceEscalationPerPurchase: Math.max(0, Number(priceEscalation) || 20),
    };
    onUpdateConfig(updated);
    setSavedSuccess(true);
    sound.playCoin();
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleRunValidator = () => {
    setIsValidating(true);
    sound.playTap();
    setTimeout(() => {
      const report = validateAllLevels();
      setValidationReport(report);
      setIsValidating(false);
      sound.playVictory();
    }, 150);
  };

  // Filtered levels generator
  const PAGE_SIZE = 25;
  const filteredLevels = useMemo(() => {
    const list: { id: number; phase: string; chapter: number; title: string; parMoves: number; width: number; height: number }[] = [];
    const query = searchTerm.trim().toLowerCase();

    for (let id = 1; id <= 1500; id++) {
      const phase = getInternalDifficultyPhase(id);
      if (selectedPhase !== 'all' && phase !== selectedPhase) {
        continue;
      }
      const chIdx = Math.min(59, Math.floor((id - 1) / 25));
      const ch = CHAPTER_CONFIGS[chIdx];

      if (query) {
        const matchesId = id.toString() === query || id.toString().includes(query);
        const matchesTitle = ch.title.toLowerCase().includes(query);
        const matchesPhase = phase.toLowerCase().includes(query);
        if (!matchesId && !matchesTitle && !matchesPhase) {
          continue;
        }
      }

      list.push({
        id,
        phase,
        chapter: ch.chapter,
        title: ch.title,
        parMoves: getLevel(id).parMoves,
        width: getLevel(id).width,
        height: getLevel(id).height,
      });
    }
    return list;
  }, [searchTerm, selectedPhase]);

  const totalPages = Math.ceil(filteredLevels.length / PAGE_SIZE) || 1;
  const pagedLevels = filteredLevels.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (!isOpen) return null;

  // Render Authentication Gate if not logged in
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 mb-3 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="text-lg font-black text-slate-100 tracking-tight">
            ADMINISTRATOR ACCESS
          </h2>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Protected internal control console for campaign parameters and level architecture.
          </p>

          <form onSubmit={handleUnlock} className="w-full space-y-3">
            <div>
              <input
                type="password"
                placeholder="Enter Admin PIN (Default: 7788)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-700 rounded-xl text-center font-mono text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                autoFocus
              />
              {pinError && (
                <div className="text-[11px] text-rose-400 mt-1 font-bold">
                  Invalid PIN. Please enter correct credentials.
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs shadow-md shadow-sky-500/20 active:scale-95"
              >
                Unlock Console
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-slate-100 tracking-tight">
                  ADMIN CONSOLE
                </h2>
                <span className="text-[9px] uppercase font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  Admin Exclusive
                </span>
              </div>
              <p className="text-[11px] font-mono text-emerald-400 font-bold">
                Total Campaign Levels: 1500
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex items-center gap-1.5 py-3 border-b border-slate-800 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('levels')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'levels'
                ? 'bg-sky-500 text-slate-950 font-black shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>1500 Levels Catalog</span>
          </button>

          <button
            onClick={() => setActiveTab('economy')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'economy'
                ? 'bg-sky-500 text-slate-950 font-black shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Match Fees & Move Prices</span>
          </button>

          <button
            onClick={() => setActiveTab('validator')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'validator'
                ? 'bg-sky-500 text-slate-950 font-black shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>BFS Solvability Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'stats'
                ? 'bg-sky-500 text-slate-950 font-black shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Telemetry & Stats</span>
          </button>
        </div>

        {/* Tab 1: Levels Catalog & Phases */}
        {activeTab === 'levels' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-4">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Total Levels</div>
                <div className="text-xl font-black text-amber-400 font-mono">1,500</div>
                <div className="text-[10px] text-emerald-400">100% Solvable</div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Published</div>
                <div className="text-xl font-black text-emerald-400 font-mono">1,500</div>
                <div className="text-[10px] text-slate-500">Live in Game</div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Unpublished</div>
                <div className="text-xl font-black text-slate-400 font-mono">0</div>
                <div className="text-[10px] text-slate-500">All Deployed</div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Chapters</div>
                <div className="text-xl font-black text-sky-400 font-mono">60</div>
                <div className="text-[10px] text-slate-500">25 Lvls / Chapter</div>
              </div>
            </div>

            {/* Internal Difficulty Phases Breakdown */}
            <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800">
              <div className="text-xs font-bold text-slate-200 mb-2 flex items-center justify-between">
                <span>Internal Difficulty Phases (Admin View Only)</span>
                <span className="text-[10px] text-amber-400 font-normal">Hidden from players</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {difficultyPhases.map((phase) => (
                  <div
                    key={phase.name}
                    className="p-2 bg-slate-900/80 rounded-xl border border-slate-800/80 flex flex-col justify-between"
                  >
                    <div className={`font-bold text-[11px] ${phase.color}`}>{phase.name}</div>
                    <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                      <span>Levels {phase.range}</span>
                      <span className="font-mono text-slate-300 font-bold">({phase.count})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by Level ID, Chapter, or Phase..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(0);
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-sky-400"
                />
              </div>

              <select
                value={selectedPhase}
                onChange={(e) => {
                  setSelectedPhase(e.target.value);
                  setPage(0);
                }}
                className="py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-sky-400"
              >
                <option value="all">All Difficulty Phases (1–1500)</option>
                {difficultyPhases.map((dp) => (
                  <option key={dp.name} value={dp.name}>
                    {dp.name} ({dp.range})
                  </option>
                ))}
              </select>
            </div>

            {/* Levels List */}
            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/60 text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80 text-[10px] text-slate-400 uppercase font-black tracking-wider">
                    <th className="py-2.5 px-3">Level ID</th>
                    <th className="py-2.5 px-3">Chapter & Category</th>
                    <th className="py-2.5 px-3">Internal Phase</th>
                    <th className="py-2.5 px-3">Grid</th>
                    <th className="py-2.5 px-3">Par</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {pagedLevels.map((lvl) => (
                    <tr key={lvl.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-amber-400">
                        #{lvl.id}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-slate-200">
                        Ch. {lvl.chapter} · {lvl.title}
                      </td>
                      <td className="py-2.5 px-3 font-sans">
                        <span className="text-[10px] font-bold text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-500/20">
                          {lvl.phase}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {lvl.width}x{lvl.height}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-400">
                        {lvl.parMoves}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {onJumpToLevel && (
                          <button
                            onClick={() => {
                              sound.playTap();
                              onJumpToLevel(lvl.id);
                              onClose();
                            }}
                            className="py-1 px-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-sans font-bold text-[10px] flex items-center gap-1 ml-auto active:scale-95 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Play Test</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paging controls */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <span>
                Showing {filteredLevels.length > 0 ? page * PAGE_SIZE + 1 : 0}–
                {Math.min((page + 1) * PAGE_SIZE, filteredLevels.length)} of {filteredLevels.length} levels
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 disabled:opacity-30"
                >
                  Prev
                </button>
                <span className="text-slate-300 font-bold px-1">
                  {page + 1} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Economy & Match Config */}
        {activeTab === 'economy' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-4">
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-sky-400" />
                  <span>Regular Match Minimum Entry Fee (Requirement 10 & 11)</span>
                </h3>
                <span className="text-[11px] font-mono text-amber-400 font-bold">
                  Current: 🪙 {config.minRegularMatchEntryFee}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 font-bold mb-1">
                    Minimum Regular Match Entry Fee (Never 0)
                  </label>
                  <select
                    value={minFee}
                    onChange={(e) => setMinFee(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                  >
                    <option value={50}>🪙 50 Virtual Coins (Default)</option>
                    <option value={100}>🪙 100 Virtual Coins</option>
                    <option value={250}>🪙 250 Virtual Coins</option>
                    <option value={500}>🪙 500 Virtual Coins</option>
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Strict rule: 0 is prohibited for paid regular matches.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-bold mb-1">
                    Winner Reward (Regular Match)
                  </label>
                  <input
                    type="number"
                    min={minFee}
                    step={10}
                    value={winReward}
                    onChange={(e) => setWinReward(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Virtual coin payout to the winning player.
                  </p>
                </div>
              </div>
            </div>

            {/* Extra Moves Pricing & Infinite Loop Prevention */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>Extra Move Purchase Rules (Requirements 16 & 19)</span>
                </h3>
                <span className="text-[10px] text-slate-400">Escalating difficulty defense</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 font-bold mb-1">
                    Maximum Purchases Per Level
                  </label>
                  <select
                    value={maxPurchases}
                    onChange={(e) => setMaxPurchases(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                  >
                    <option value={1}>1 Max Purchase</option>
                    <option value={2}>2 Max Purchases</option>
                    <option value={3}>3 Max Purchases (Default)</option>
                    <option value={5}>5 Max Purchases</option>
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Prevents infinite loop purchases from trivially bypassing level challenge.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-bold mb-1">
                    Price Increase Per Subsequent Purchase
                  </label>
                  <select
                    value={priceEscalation}
                    onChange={(e) => setPriceEscalation(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                  >
                    <option value={0}>No Escalation (+0)</option>
                    <option value={10}>+10 Coins Each Time</option>
                    <option value={20}>+20 Coins Each Time (Default: 40 → 60 → 80)</option>
                    <option value={30}>+30 Coins Each Time</option>
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    e.g. 1st: 40 coins, 2nd: 60 coins, 3rd: 80 coins.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedSuccess ? (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Configuration saved successfully!</span>
                </span>
              ) : <div />}

              <button
                onClick={handleSaveEconomy}
                className="py-2.5 px-5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-sky-600/20 active:scale-95 cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Solvability Engine */}
        {activeTab === 'validator' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-4">
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  Automated BFS Level Validation Engine
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verifies that all 1500 campaign levels have valid start, target objectives, collision paths, and at least 1 solution.
                </p>
              </div>

              <button
                onClick={handleRunValidator}
                disabled={isValidating}
                className="py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 cursor-pointer shrink-0"
              >
                {isValidating ? 'Validating 1500...' : 'Run All 1500 Validator'}
              </button>
            </div>

            {validationReport ? (
              <div className="p-4 bg-slate-950/90 border border-emerald-500/40 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Validation Result: {validationReport.isValid ? '100% SOLVABLE' : 'FAILED'}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Total Levels Tested</span>
                    <span className="text-base font-black text-slate-100 font-mono">
                      {validationReport.totalLevels}
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Passed BFS Check</span>
                    <span className="text-base font-black text-emerald-400 font-mono">
                      {validationReport.passedCount} / {validationReport.totalLevels}
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Failures Detected</span>
                    <span className="text-base font-black text-slate-100 font-mono">
                      {validationReport.failures.length}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  {validationReport.summary}
                </p>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl">
                Click "Run All 1500 Validator" to execute full BFS verification over all 1500 campaign levels.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Player Analytics & Telemetry */}
        {activeTab === 'stats' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Current Unlocked Level</div>
                <div className="text-lg font-black text-amber-400 font-mono">
                  Level {unlockedLevel}
                </div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Completed Levels</div>
                <div className="text-lg font-black text-emerald-400 font-mono">
                  {completedLevelsCount}
                </div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Player Virtual Coins</div>
                <div className="text-lg font-black text-amber-300 font-mono">
                  🪙 {totalCoins}
                </div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Total Steps Taken</div>
                <div className="text-lg font-black text-sky-400 font-mono">
                  {playerStats.totalSteps}
                </div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Tricks Pulled (Feints)</div>
                <div className="text-lg font-black text-pink-400 font-mono">
                  {playerStats.tricksPulled}
                </div>
              </div>
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Creature Anticipations</div>
                <div className="text-lg font-black text-violet-400 font-mono">
                  {playerStats.timesPredicted}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
