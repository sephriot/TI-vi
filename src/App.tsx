import { useEffect, useState, useMemo } from 'react';
import { Chart } from './components/Chart';
import { Controls } from './components/Controls';
import { fetchKlines } from './utils/bybit';
import { calculateSAR } from './utils/sar';
import { calculateADX } from './utils/adx';
import { calculateATR } from './utils/atr';
import { calculateEMA } from './utils/ema';
import { calculateStrategyPNL } from './utils/pnl';
import { StrategyPanel } from './components/StrategyPanel';
import type { Kline, SARParams, ADXParams, ATRParams, EMAParams, IndicatorToggles } from './types';
import { Activity } from 'lucide-react';
import './App.css';

function App() {
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [interval, setInterval] = useState('D');
  const [klines, setKlines] = useState<Kline[]>([]);
  const [loading, setLoading] = useState(true);
  const [sarParams, setSarParams] = useState<SARParams>({
    afStart: 0.02,
    afMax: 0.2,
    afIncrement: 0.02,
  });
  const [adxParams, setAdxParams] = useState<ADXParams>({
    period: 14,
  });
  const [atrParams, setAtrParams] = useState<ATRParams>({
    period: 14,
  });
  const [emaParams, setEmaParams] = useState<EMAParams>({
    period: 20,
  });
  const [toggles, setToggles] = useState<IndicatorToggles>({
    showSar: true,
    showAdx: true,
    showAtr: true,
    showEma: true,
    showPnl: true,
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchKlines(symbol, interval);
        setKlines(data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [symbol, interval]);

  const sarData = useMemo(() => {
    return calculateSAR(klines, sarParams);
  }, [klines, sarParams]);

  const strategyStats = useMemo(() => {
    return calculateStrategyPNL(klines, sarData);
    // Depend on sarParams as well to force recompute when inputs change,
    // even if sarData reference happens to stay identical.
  }, [klines, sarData, sarParams]);

  const adxData = useMemo(() => {
    if (!toggles.showAdx) return [];
    return calculateADX(klines, adxParams.period);
  }, [klines, adxParams, toggles.showAdx]);

  const atrData = useMemo(() => {
    if (!toggles.showAtr) return [];
    return calculateATR(klines, atrParams.period);
  }, [klines, atrParams, toggles.showAtr]);

  const emaData = useMemo(() => {
    if (!toggles.showEma) return [];
    return calculateEMA(klines, emaParams.period);
  }, [klines, emaParams, toggles.showEma]);

  const handleSarParamChange = (key: keyof SARParams, value: number) => {
    setSarParams(prev => ({ ...prev, [key]: value }));
  };

  const handleAdxParamChange = (key: keyof ADXParams, value: number) => {
    setAdxParams(prev => ({ ...prev, [key]: value }));
  };

  const handleAtrParamChange = (key: keyof ATRParams, value: number) => {
    setAtrParams(prev => ({ ...prev, [key]: value }));
  };

  const handleEmaParamChange = (key: keyof EMAParams, value: number) => {
    setEmaParams(prev => ({ ...prev, [key]: value }));
  };

  const handleToggleChange = (key: keyof IndicatorToggles, value: boolean) => {
    setToggles(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="flex items-center gap-2">
          <Activity className="text-accent w-6 h-6" />
          <h1>Technical Indicators Visualizer</h1>
        </div>
        <div className="text-xs text-secondary">
          Data provided by Bybit
        </div>
      </header>

      <main className="main-content">
        <Controls
          symbol={symbol}
          onSymbolChange={setSymbol}
          interval={interval}
          onIntervalChange={setInterval}
          sarParams={sarParams}
          onSarParamChange={handleSarParamChange}
          adxParams={adxParams}
          onAdxParamChange={handleAdxParamChange}
          atrParams={atrParams}
          onAtrParamChange={handleAtrParamChange}
          emaParams={emaParams}
          onEmaParamChange={handleEmaParamChange}
          toggles={toggles}
          onToggleChange={handleToggleChange}
        />

        <div className="chart-wrapper">
          {loading && (
            <div className="loading-overlay">
              <div className="spinner" />
            </div>
          )}
          <Chart
            klines={klines}
            sarData={sarData}
            adxData={adxData}
            atrData={atrData}
            emaData={emaData}
            pnlData={strategyStats.pnlHistory}
            toggles={toggles}
          />
        </div>

        <StrategyPanel stats={strategyStats} />
      </main>
    </div>
  );
}

export default App;
