import { useEffect, useState, useMemo } from 'react';
import { Chart } from './components/Chart';
import { Controls } from './components/Controls';
import { fetchKlines } from './utils/bybit';
import { calculateSAR } from './utils/sar';
import { calculateADX } from './utils/adx';
import { calculateATR } from './utils/atr';
import { calculateEMA } from './utils/ema';
import type { Kline, SARParams, ADXParams, ATRParams, EMAParams, IndicatorToggles } from './types';
import { Activity } from 'lucide-react';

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
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchKlines(symbol, interval, 10000);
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

  const adxData = useMemo(() => {
    return calculateADX(klines, adxParams.period);
  }, [klines, adxParams]);

  const atrData = useMemo(() => {
    return calculateATR(klines, atrParams.period);
  }, [klines, atrParams]);

  const emaData = useMemo(() => {
    return calculateEMA(klines, emaParams.period);
  }, [klines, emaParams]);

  const handleSarParamChange = (key: keyof SARParams, value: number) => {
    setSarParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleAdxParamChange = (key: keyof ADXParams, value: number) => {
    setAdxParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleAtrParamChange = (key: keyof ATRParams, value: number) => {
    setAtrParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleEmaParamChange = (key: keyof EMAParams, value: number) => {
    setEmaParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleToggleChange = (key: keyof IndicatorToggles, value: boolean) => {
    setToggles(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="flex items-center gap-3">
          <Activity className="text-accent" size={24} />
          <h1>Technical Indicators Visualizer</h1>
        </div>
        <div className="text-sm text-secondary">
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
            toggles={toggles}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
