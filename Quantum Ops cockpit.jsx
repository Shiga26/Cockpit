import React, { useState, useEffect, useMemo, useCallback } from 'react';

// =========================================================================
// MOCK ICONS (Lucide-React equivalents for single-file environment)
// =========================================================================
const ZapIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const ClockIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></svg>;
const TargetIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
const AlertCircleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
const TrendingUpIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13 16 9 12 2 19"/><polyline points="16 7 22 7 22 13"/></svg>;
const SettingsIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.7 13.7c.6 1-.3 2.1-1.3 2.1H5.6c-1 0-1.9-1.1-1.3-2.1l7.3-12.2c.4-.7 1.3-.7 1.7 0l7.4 12.2z"/></svg>;
const DollarSignIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const CheckCircleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const XCircleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
const HandIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 12.5a2.5 2.5 0 0 0-5 0v3.7a2.5 2.5 0 0 1-5 0v-2.1a2.5 2.5 0 0 1 5 0V14"/><path d="M7 21v-4.3a4.7 4.7 0 0 1 1.7-3.7l6-6a4.7 4.7 0 0 1 3.7-1.7h1.4a2 2 0 0 1 2 2v.5a2 2 0 0 1-2 2h-1.4a4.7 4.7 0 0 0-3.7 1.7l-6 6a4.7 4.7 0 0 0-1.7 3.7V21"/></svg>;


// =========================================================================
// HELPER FUNCTIONS
// =========================================================================

/**
 * Calculates the current time and the UTC+3 hour for Killzone checks.
 * @returns {{ currentHourUTC3: number, localTime: Date }}
 */
const getInitialTimeData = () => {
    const now = new Date();
    // Calculate UTC time in milliseconds
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    // Add 3 hours (3 * 60 * 60 * 1000 ms) to get UTC+3
    const utc3TimeMs = utcTime + (3 * 3600000);
    const utc3Date = new Date(utc3TimeMs);
    
    return {
        currentHourUTC3: utc3Date.getHours(),
        localTime: now,
    };
};

/**
 * Calculates position size based on inputs (simplified for mock purposes)
 * @param {number} equity
 * @param {number} riskPercent
 * @param {number} entryPrice
 * @param {number} stopLossPrice
 * @returns {{ riskAmount: number, maxLossPerTrade: number, positionSize: number }}
 */
const calculatePositionSize = (equity, riskPercent, entryPrice, stopLossPrice) => {
    if (equity <= 0 || riskPercent <= 0 || entryPrice <= 0 || stopLossPrice <= 0 || entryPrice === stopLossPrice) {
        return { riskAmount: 0, maxLossPerTrade: 0, positionSize: 0 };
    }

    const riskAmount = equity * (riskPercent / 100);
    const priceDifference = Math.abs(entryPrice - stopLossPrice);
    const maxLossPerTrade = priceDifference / entryPrice; // Percentage loss if stop is hit
    const positionSize = riskAmount / priceDifference; // In units of the asset

    return {
        riskAmount: parseFloat(riskAmount.toFixed(2)),
        maxLossPerTrade: parseFloat(maxLossPerTrade * 100).toFixed(2), // as percentage
        positionSize: parseFloat(positionSize.toFixed(4)),
    };
};

/**
 * Mocks the fetch with exponential backoff for a real API call.
 * This function will mock success or failure based on the coin ID.
 */
const MOCK_COINS = [
    { id: 'solana', symbol: 'sol', name: 'Solana', current_price: 150.50, total_volume: 800000000, price_change_percentage_24h: 15.2, image: 'https://placehold.co/60x60/34D399/000?text=SOL' },
    { id: 'ethereum', symbol: 'eth', name: 'Ethereum', current_price: 3800.00, total_volume: 12000000000, price_change_percentage_24h: 2.1, image: 'https://placehold.co/60x60/3b82f6/000?text=ETH' },
    { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', current_price: 68000.00, total_volume: 25000000000, price_change_percentage_24h: -0.5, image: 'https://placehold.co/60x60/FCD34D/000?text=BTC' },
    { id: 'pepe', symbol: 'pepe', name: 'Pepe', current_price: 0.000013, total_volume: 150000000, price_change_percentage_24h: 30.5, image: 'https://placehold.co/60x60/FDBA74/000?text=PEPE' },
    { id: 'chainlink', symbol: 'link', name: 'Chainlink', current_price: 18.20, total_volume: 50000000, price_change_percentage_24h: 8.8, image: 'https://placehold.co/60x60/A78BFA/000?text=LINK' },
];

// =========================================================================
// 1. KILLZONE CLOCK COMPONENT (Tool_0 Logic)
// =========================================================================

const KillzoneClock = React.memo(({ currentHourUTC3 }) => {
    const killzones = useMemo(() => [
        { name: 'Asian Range', start: '03:00', end: '07:00', desc: 'Low Volatility/Consolidation', hourRange: [3, 4, 5, 6] },
        { name: 'London Bias Formation', start: '07:00', end: '10:00', desc: 'Bias Confirmation/Entry', hourRange: [7, 8, 9] },
        { name: 'NY Open Execution Core', start: '15:00', end: '20:00', desc: 'High Volatility/Primary Entries', hourRange: [15, 16, 17, 18, 19] },
        { name: 'Profit Taking/Fade', start: '17:30', end: '19:00', desc: 'Fade Opportunities Only', hourRange: [17, 18] },
        { name: 'No New Entries', start: '20:00', end: '03:00', desc: 'Risk Off/Only Manage Positions', hourRange: [20, 21, 22, 23, 0, 1, 2] },
    ], []);

    const activeZone = useMemo(() => {
        return killzones.find(zone => zone.hourRange.includes(currentHourUTC3));
    }, [currentHourUTC3, killzones]);

    return (
        <div className="card p-6 rounded-xl shadow-2xl bg-slate-800/60 transition-all duration-300">
            <h2 className="text-xl font-bold text-yellow-300 mb-4 flex items-center gap-2">
                <ClockIcon size={20} /> ICT KILLZONE ROLEX
            </h2>
            <div className="flex justify-between items-center mb-6">
                <div className="text-4xl font-extrabold font-mono text-white tracking-wider">
                    {activeZone?.start} - {activeZone?.end}
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-400">Current UTC+3 Hour</p>
                    <p className="text-2xl font-bold text-blue-400">{currentHourUTC3.toString().padStart(2, '0')}:XX</p>
                </div>
            </div>

            <div className="space-y-4">
                {killzones.map((zone) => {
                    const isActive = zone.name === activeZone?.name;
                    return (
                        <div
                            key={zone.name}
                            className={`p-3 rounded-lg flex items-center transition-all duration-200 ${
                                isActive ? 'bg-yellow-600/20 ring-2 ring-yellow-500' : 'bg-slate-700/50 hover:bg-slate-700/80'
                            }`}
                        >
                            <span className={`text-sm font-semibold w-32 ${isActive ? 'text-yellow-300' : 'text-slate-300'}`}>
                                {zone.name}
                            </span>
                            <span className={`text-xs font-mono ml-auto px-2 py-1 rounded-full ${isActive ? 'bg-yellow-500/30 text-yellow-100' : 'bg-slate-600 text-slate-400'}`}>
                                {zone.start} - {zone.end} (UTC+3)
                            </span>
                            {isActive && <div className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});

// =========================================================================
// 2. REGIME SCORECARD COMPONENT (Tool_2 Logic)
// =========================================================================

const regimes = {
    'Expansion (Bullish)': { desc: 'Capital inflow, broad participation (TOTAL3 up). Look for TR/VCVB longs.', risk: 5, maxDD: 20, models: [3, 4] },
    'Retracement (Neutral)': { desc: 'Market consolidating, liquidity pockets forming. Look for VM/TC reversals.', risk: 2.5, maxDD: 10, models: [1, 2] },
    'Contraction (Bearish)': { desc: 'Risk-off, capital outflow (TOTAL3 down). Look for TC shorts or stand aside.', risk: 1.5, maxDD: 5, models: [1] },
    'Kill Switch (OFF)': { desc: 'Macro or micro kill-switch triggered (e.g., FGI extreme, BTC spike). DO NOT TRADE.', risk: 0, maxDD: 0, models: [] },
};

const MODEL_MAP = {
    1: { name: 'Trap Catcher (TC)', desc: 'Liquidity Sweep + MSS', color: 'text-pink-400' },
    2: { name: 'Value Magnet (VM)', desc: 'VWAP + FVG + IBOS', color: 'text-green-400' },
    3: { name: 'Trend Rider (TR)', desc: 'FEMA Crossover', color: 'text-blue-400' },
    4: { name: 'Ignition Switch (IS)', desc: 'VCVB Breakout', color: 'text-yellow-400' },
};

const RegimeScorecard = React.memo(({ onRegimeChange, onKillSwitch }) => {
    const [score, setScore] = useState(0);
    const [killSwitchActive, setKillSwitchActive] = useState(false);
    const [btcDominance, setBtcDominance] = useState(52.5);
    const [total3Trend, setTotal3Trend] = useState('Up');
    const [fgiValue, setFgiValue] = useState(65);

    const calcRegimeScore = (isKill, dom, total3, fgi) => {
        if (isKill) return 0;
        let s = 0;
        
        // FGI Score: Extreme Fear (<15) or Extreme Greed (>85) reduces score heavily.
        if (fgi < 15 || fgi > 85) s -= 5;
        
        // TOTAL3 Trend Score: Most important for Altcoin warfare
        if (total3 === 'Up') s += 4;
        else if (total3 === 'Down') s -= 4;
        else s += 0; // Flat

        // BTC.D Score: Rising BTC.D (capital into BTC) is bad for alts.
        if (dom < 50) s += 2;
        else if (dom > 55) s -= 2;
        
        // BTC Trend (Mock)
        s += 1; // Assuming a neutral/positive BTC trend

        return Math.max(-5, Math.min(5, s));
    };

    useEffect(() => {
        const newScore = calcRegimeScore(killSwitchActive, btcDominance, total3Trend, fgiValue);
        setScore(newScore);

        let newRegime = 'Retracement (Neutral)';
        if (killSwitchActive) {
            newRegime = 'Kill Switch (OFF)';
        } else if (newScore >= 3) {
            newRegime = 'Expansion (Bullish)';
        } else if (newScore <= -3) {
            newRegime = 'Contraction (Bearish)';
        }
        
        const regimeData = regimes[newRegime];
        onRegimeChange(newRegime);
        onKillSwitch(killSwitchActive);

    }, [killSwitchActive, btcDominance, total3Trend, fgiValue, onRegimeChange, onKillSwitch]);

    const currentRegime = useMemo(() => {
        let name = 'Retracement (Neutral)';
        if (killSwitchActive) {
            name = 'Kill Switch (OFF)';
        } else if (score >= 3) {
            name = 'Expansion (Bullish)';
        } else if (score <= -3) {
            name = 'Contraction (Bearish)';
        }
        return regimes[name];
    }, [score, killSwitchActive]);

    const scoreClass = score > 0 ? 'text-green-400' : score < 0 ? 'text-red-400' : 'text-yellow-400';

    return (
        <div className="card p-6 rounded-xl shadow-2xl bg-slate-800/60">
            <h2 className="text-xl font-bold text-pink-300 mb-4 flex items-center gap-2">
                <SettingsIcon size={20} /> REGIME & BREADTH SCORECARD
            </h2>

            {/* Score and Kill Switch */}
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-700">
                <div>
                    <p className="text-sm font-semibold text-slate-400">Regime Score (Max ±5)</p>
                    <div className="flex items-end gap-2">
                        <span className={`text-4xl font-extrabold ${scoreClass}`}>{score}</span>
                        <p className={`text-xs font-semibold ${scoreClass}`}>{score > 0 ? 'RISK ON' : score < 0 ? 'RISK OFF' : 'NEUTRAL'}</p>
                    </div>
                </div>
                <button
                    onClick={() => setKillSwitchActive(prev => !prev)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold shadow-lg transition-colors ${
                        killSwitchActive
                            ? 'bg-red-700 hover:bg-red-600 text-white'
                            : 'bg-green-700 hover:bg-green-600 text-white'
                    }`}
                >
                    {killSwitchActive ? 'KILL SWITCH ACTIVE' : 'RISK ALIGNMENT OK'}
                </button>
            </div>

            {/* Current Regime */}
            <div className={`p-4 rounded-lg mb-6 ${killSwitchActive ? 'bg-red-900/40 border-red-500' : 'bg-blue-900/40 border-blue-500'} border-l-4`}>
                <h3 className="text-2xl font-black text-white">{killSwitchActive ? 'KILL SWITCH (OFF)' : currentRegime.name}</h3>
                <p className="text-sm text-slate-300 mt-1">{currentRegime.desc}</p>
            </div>

            {/* Models and Risk */}
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                    <p className="text-xs font-semibold text-slate-400 mb-2">Activated Champion Models:</p>
                    <div className="flex flex-wrap gap-2">
                        {Object.entries(MODEL_MAP).map(([id, model]) => {
                            const isModelActive = currentRegime.models.includes(Number(id));
                            return (
                                <span 
                                    key={id} 
                                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all duration-200 ${
                                        isModelActive && !killSwitchActive 
                                            ? `${model.color} bg-slate-700/50 ring-2 ring-slate-500` 
                                            : 'text-slate-500 bg-slate-800/50'
                                    }`}
                                >
                                    {model.name}
                                </span>
                            );
                        })}
                    </div>
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-400">Max Risk / Trade</p>
                    <span className="text-2xl font-bold text-green-400">{currentRegime.risk}%</span>
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-400">Max Daily Drawdown</p>
                    <span className="text-2xl font-bold text-red-400">-{currentRegime.maxDD}%</span>
                </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-700">
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Input Filters (Simulated)</h3>
                <div className="flex justify-between text-xs text-slate-300">
                    <label className="flex items-center gap-2">
                        BTC.D: <input type="number" min="40" max="60" value={btcDominance} onChange={(e) => setBtcDominance(Number(e.target.value))} className="w-16 p-1 bg-slate-700 rounded text-center"/>%
                    </label>
                    <label className="flex items-center gap-2">
                        TOTAL3: 
                        <select value={total3Trend} onChange={(e) => setTotal3Trend(e.target.value)} className="p-1 bg-slate-700 rounded">
                            <option value="Up">Up</option>
                            <option value="Flat">Flat</option>
                            <option value="Down">Down</option>
                        </select>
                    </label>
                    <label className="flex items-center gap-2">
                        FGI: <input type="number" min="0" max="100" value={fgiValue} onChange={(e) => setFgiValue(Number(e.target.value))} className="w-16 p-1 bg-slate-700 rounded text-center"/>
                    </label>
                </div>
            </div>
        </div>
    );
});

// =========================================================================
// 3. CPLVM SCANNER COMPONENT (Tool_3 Logic)
// =========================================================================

const CPLVMScanner = React.memo(({ activeRegime }) => {
    const [coins, setCoins] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Scoring logic (simplified)
    const calculateScore = (value, thresholds) => {
        if (value >= thresholds[0]) return 3; // High
        if (value >= thresholds[1]) return 2; // Mid
        return 1; // Low
    };

    const runScan = useCallback(async () => {
        setLoading(true);
        setError(null);
        setCoins([]);

        // Mock API call to simulate CoinGecko/C-PLVM data fetch
        await new Promise(resolve => setTimeout(resolve, 1500)); 

        try {
            // In a real application, replace the MOCK_COINS with a fetch call:
            // const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?...');
            // const data = await response.json();
            const data = MOCK_COINS;
            
            const scoredData = data.map(coin => {
                // V: Volatility/Momentum Score (24h Change)
                const v_score = calculateScore(coin.price_change_percentage_24h, [10, 5]);

                // L: Liquidity Score (Total Volume in M)
                const l_score = calculateScore(coin.total_volume / 1000000, [1000, 100]); 

                const totalScore = v_score + l_score;

                let status = 'Watch';
                if (totalScore >= 5 && activeRegime.includes('Expansion')) {
                    status = 'ALPHA';
                } else if (totalScore >= 4 && activeRegime.includes('Retracement')) {
                    status = 'Setup';
                }

                return {
                    ...coin,
                    v_score,
                    l_score,
                    totalScore,
                    status,
                };
            }).sort((a, b) => b.totalScore - a.totalScore); // Sort by highest C-PLVM Score

            setCoins(scoredData);
        } catch (err) {
            console.error('CPLVM Scan Error:', err);
            setError('Failed to fetch data. Check network or API limits.');
        } finally {
            setLoading(false);
        }
    }, [activeRegime]);

    const getScoreClass = (score) => {
        if (score === 3) return 'bg-green-600';
        if (score === 2) return 'bg-yellow-600';
        return 'bg-red-600';
    };

    const getStatusClass = (status) => {
        if (status === 'ALPHA') return 'text-green-400 font-extrabold';
        if (status === 'Setup') return 'text-yellow-400 font-bold';
        return 'text-slate-400';
    };

    return (
        <div className="card p-6 rounded-xl shadow-2xl bg-slate-800/60 h-full flex flex-col">
            <header className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-300 flex items-center gap-2">
                    <TargetIcon size={20} /> C-PLVM AUTO-SCANNER
                </h2>
                <button 
                    onClick={runScan} 
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-opacity disabled:opacity-50"
                >
                    {loading ? 'SCANNING...' : 'RUN SCAN'}
                </button>
            </header>
            
            <p className="text-sm text-slate-400 mb-4">Regime Filter: <span className="font-bold text-blue-300">{activeRegime}</span></p>

            <div className="overflow-x-auto flex-grow">
                {error && <p className="text-red-500 text-center py-4">{error}</p>}
                {coins.length === 0 && !loading && !error && (
                    <p className="text-slate-500 text-center py-4">Hit RUN SCAN to filter potential assets by C-PLVM score (Catalyst-Price-Liquidity-Volatility-Momentum).</p>
                )}
                
                {coins.length > 0 && (
                    <table className="min-w-full divide-y divide-slate-700 text-sm font-mono">
                        <thead className="bg-slate-700/50 sticky top-0">
                            <tr>
                                <th className="p-3 text-left">Rank</th>
                                <th className="p-3 text-left">Asset</th>
                                <th className="p-3 text-right">Vol (M) / L-Score</th>
                                <th className="p-3 text-right">24h% / V-Score</th>
                                <th className="p-3 text-right">C-PLVM</th>
                                <th className="p-3 text-left">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {coins.map((coin, index) => (
                                <tr key={coin.id} className="hover:bg-slate-700/30">
                                    <td className="p-3 text-slate-400">#{index + 1}</td>
                                    <td className="p-3 font-bold flex items-center gap-2">
                                        <img src={coin.image} alt="" className="w-5 h-5 rounded-full"/> {coin.symbol.toUpperCase()}
                                    </td>
                                    <td className="p-3 text-right">
                                        ${(coin.total_volume/1000000).toFixed(1)}M <span className={`inline-block w-4 h-4 text-xs text-center rounded-full ${getScoreClass(coin.l_score)}`}>{coin.l_score}</span>
                                    </td>
                                    <td className={`p-3 text-right ${coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {coin.price_change_percentage_24h.toFixed(1)}% <span className={`inline-block w-4 h-4 text-xs text-center rounded-full ${getScoreClass(coin.v_score)}`}>{coin.v_score}</span>
                                    </td>
                                    <td className="p-3 text-right font-bold text-lg text-yellow-300">{coin.totalScore}</td>
                                    <td className={`p-3 ${getStatusClass(coin.status)}`}>{coin.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
});


// =========================================================================
// 4. VALIDATOR CARD COMPONENT (Tool_1 Logic)
// =========================================================================

const ValidatorCard = React.memo(({ activeRegime, isKillSwitch }) => {
    const [inputs, setInputs] = useState({
        equity: 10000,
        riskPercent: 2.0,
        entryPrice: 150.50,
        stopLossPrice: 148.00,
        targetPrice: 165.00,
    });

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info'); // 'info', 'success', 'error'

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInputs(prev => ({ ...prev, [name]: Number(value) }));
    };

    const { riskAmount, maxLossPerTrade, positionSize } = useMemo(() => 
        calculatePositionSize(inputs.equity, inputs.riskPercent, inputs.entryPrice, inputs.stopLossPrice)
    , [inputs]);

    const riskRewardRatio = useMemo(() => {
        const risk = Math.abs(inputs.entryPrice - inputs.stopLossPrice);
        const reward = Math.abs(inputs.targetPrice - inputs.entryPrice);
        if (risk === 0 || reward === 0) return 0;
        return (reward / risk);
    }, [inputs.entryPrice, inputs.stopLossPrice, inputs.targetPrice]);
    
    const isTradeValid = useMemo(() => {
        if (isKillSwitch || riskRewardRatio < 2 || activeRegime.includes('Contraction')) return false;
        return true;
    }, [isKillSwitch, riskRewardRatio, activeRegime]);

    const runValidation = () => {
        if (isKillSwitch) {
            setMessageType('error');
            setMessage('KILL SWITCH ACTIVE: Trading is forbidden under current macro conditions.');
        } else if (riskRewardRatio < 2) {
            setMessageType('error');
            setMessage('VALIDATION FAILED: R:R is too low. Must be 2.0 or greater.');
        } else if (activeRegime.includes('Contraction')) {
            setMessageType('error');
            setMessage('VALIDATION FAILED: Contraction Regime is active. Only TC shorts allowed; high-risk entry.');
        } else {
            setMessageType('success');
            setMessage('ALPHA SIGNAL VALIDATED. R:R is good. Regime alignment confirmed. Execute with confidence.');
        }
    };

    const msgClass = {
        'info': 'bg-blue-900/40 border-blue-500 text-blue-200',
        'success': 'bg-green-900/40 border-green-500 text-green-200',
        'error': 'bg-red-900/40 border-red-500 text-red-200',
    }[messageType];

    return (
        <div className="card p-6 rounded-xl shadow-2xl bg-slate-800/60">
            <h2 className="text-xl font-bold text-yellow-300 mb-4 flex items-center gap-2">
                <DollarSignIcon size={20} /> ALPHA STRATEGY VALIDATOR
            </h2>

            {/* Input Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                {[
                    { name: 'equity', label: 'Total Equity ($)', value: inputs.equity, step: 1000 },
                    { name: 'riskPercent', label: 'Risk % per Trade', value: inputs.riskPercent, step: 0.5 },
                    { name: 'entryPrice', label: 'Entry Price ($)', value: inputs.entryPrice, step: 0.1 },
                    { name: 'stopLossPrice', label: 'Stop Loss Price ($)', value: inputs.stopLossPrice, step: 0.1 },
                    { name: 'targetPrice', label: 'Target Price ($)', value: inputs.targetPrice, step: 0.1 },
                ].map(({ name, label, value, step }) => (
                    <div key={name} className="flex flex-col">
                        <label className="text-slate-400 mb-1">{label}</label>
                        <input
                            type="number"
                            name={name}
                            value={value}
                            onChange={handleInputChange}
                            step={step}
                            className="bg-slate-700 p-2 rounded-lg border border-slate-600 text-white font-mono"
                        />
                    </div>
                ))}
            </div>

            <button 
                onClick={runValidation}
                disabled={!inputs.entryPrice || !inputs.stopLossPrice || !inputs.targetPrice || inputs.entryPrice === inputs.stopLossPrice}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-3 rounded-xl text-lg font-bold shadow-lg transition-colors disabled:opacity-50 mb-4"
            >
                RUN PRE-TRADE VALIDATION
            </button>

            {/* Results and Validation Message */}
            <div className={`p-4 rounded-xl border-l-4 ${msgClass} transition-all duration-300 min-h-[4rem] flex flex-col justify-center`}>
                <div className="flex items-start gap-3">
                    {messageType === 'success' ? <CheckCircleIcon size={20} /> : <XCircleIcon size={20} />}
                    <p className="text-sm font-semibold">{message || 'Inputs ready. Hit RUN PRE-TRADE VALIDATION.'}</p>
                </div>
            </div>

            {/* Position Sizing and R:R */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-700">
                <div className="text-center">
                    <p className="text-sm text-slate-400">Max Risk ($)</p>
                    <span className="text-xl font-bold text-red-400">${riskAmount.toLocaleString()}</span>
                </div>
                <div className="text-center">
                    <p className="text-sm text-slate-400">Position Size (Units)</p>
                    <span className="text-xl font-bold text-green-400">{positionSize.toLocaleString()}</span>
                </div>
                <div className="text-center">
                    <p className="text-sm text-slate-400">R:R Ratio</p>
                    <span className={`text-xl font-bold ${riskRewardRatio >= 2 ? 'text-green-400' : 'text-red-400'}`}>{riskRewardRatio.toFixed(2)}:1</span>
                </div>
            </div>
        </div>
    );
});


// =========================================================================
// MAIN APP COMPONENT
// =========================================================================

export default function App() {
    const [timeData, setTimeData] = useState(getInitialTimeData());
    const [activeRegime, setActiveRegime] = useState('Expansion (Bullish)');
    const [isKillSwitch, setIsKillSwitch] = useState(false);

    // Update time every minute
    useEffect(() => {
        const interval = setInterval(() => {
            setTimeData(getInitialTimeData());
        }, 60000); // 60 seconds

        return () => clearInterval(interval);
    }, []);

    const handleRegimeChange = useCallback((newRegime) => {
        setActiveRegime(newRegime);
    }, []);

    const handleKillSwitch = useCallback((isKilled) => {
        setIsKillSwitch(isKilled);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8 text-slate-100 font-sans">
            <header className="mb-8 p-4 rounded-xl bg-slate-800/50 shadow-lg border-b-4 border-blue-600">
                <h1 className="text-3xl md:text-4xl font-extrabold text-blue-400 flex items-center gap-2">
                    <ZapIcon size={28} className="text-yellow-400" /> QUANTUM OPS COCKPIT V3.0
                </h1>
                <p className="text-slate-400 text-md italic mt-1">Unified Intelligence: Regime, Timing, Selection, Execution.</p>
            </header>

            {/* Main Grid: 2 Columns on Large Screens */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* COLUMN 1: Gating & Timing */}
                <div className="flex flex-col gap-8">
                    <RegimeScorecard onRegimeChange={handleRegimeChange} onKillSwitch={handleKillSwitch} />
                    <KillzoneClock currentHourUTC3={timeData.currentHourUTC3} />
                </div>

                {/* COLUMN 2: Selection & Execution */}
                <div className="flex flex-col gap-8">
                    <CPLVMScanner activeRegime={activeRegime} />
                    <ValidatorCard activeRegime={activeRegime} isKillSwitch={isKillSwitch} />
                </div>
            </div>

            <footer className="mt-8 text-xs text-slate-600 text-center max-w-4xl mx-auto">
                <p>Architecture based on the All-Weather 2+2 Champion Framework. All times are referenced to UTC+3 (EAT).</p>
            </footer>
        </div>
    );
};
