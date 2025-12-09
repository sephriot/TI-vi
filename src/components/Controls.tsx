import React from 'react';
import type { SARParams, ADXParams, ATRParams, EMAParams, IndicatorToggles } from '../types';

interface ControlsProps {
  symbol: string;
  onSymbolChange: (symbol: string) => void;
  interval: string;
  onIntervalChange: (interval: string) => void;
  sarParams: SARParams;
  onSarParamChange: (key: keyof SARParams, value: number) => void;
  adxParams: ADXParams;
  onAdxParamChange: (key: keyof ADXParams, value: number) => void;
  atrParams: ATRParams;
  onAtrParamChange: (key: keyof ATRParams, value: number) => void;
  emaParams: EMAParams;
  onEmaParamChange: (key: keyof EMAParams, value: number) => void;
  toggles: IndicatorToggles;
  onToggleChange: (key: keyof IndicatorToggles, value: boolean) => void;
}

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT'];
const INTERVALS = [
  { label: '1 Minute', value: '1' },
  { label: '5 Minutes', value: '5' },
  { label: '15 Minutes', value: '15' },
  { label: '1 Hour', value: '60' },
  { label: '4 Hours', value: '240' },
  { label: '1 Day', value: 'D' },
];

export const Controls: React.FC<ControlsProps> = ({ 
  symbol, 
  onSymbolChange, 
  interval,
  onIntervalChange,
  sarParams, 
  onSarParamChange,
  adxParams,
  onAdxParamChange,
  atrParams,
  onAtrParamChange,
  emaParams,
  onEmaParamChange,
  toggles,
  onToggleChange
}) => {
  return (
    <div className="glass-panel sidebar">
      <h2 className="text-xl font-bold mb-6 text-white">Controls</h2>
      
      <div className="mb-6">
        <label className="control-label">Symbol</label>
        <select value={symbol} onChange={(e) => onSymbolChange(e.target.value)}>
          {SYMBOLS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="mb-6">
        <label className="control-label">Interval</label>
        <select value={interval} onChange={(e) => onIntervalChange(e.target.value)}>
          {INTERVALS.map((i) => (
            <option key={i.value} value={i.value}>{i.label}</option>
          ))}
        </select>
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">Start AF</label>
          <span className="text-accent font-mono text-sm">{sarParams.afStart.toFixed(3)}</span>
        </div>
        <input
          type="range"
          min="0.001"
          max="0.1"
          step="0.001"
          value={sarParams.afStart}
          onChange={(e) => onSarParamChange('afStart', parseFloat(e.target.value))}
        />
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">Increment AF</label>
          <span className="text-accent font-mono text-sm">{sarParams.afIncrement.toFixed(3)}</span>
        </div>
        <input
          type="range"
          min="0.001"
          max="0.1"
          step="0.001"
          value={sarParams.afIncrement}
          onChange={(e) => onSarParamChange('afIncrement', parseFloat(e.target.value))}
        />
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">Max AF</label>
          <span className="text-accent font-mono text-sm">{sarParams.afMax.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min="0.01"
          max="0.5"
          step="0.01"
          value={sarParams.afMax}
          onChange={(e) => onSarParamChange('afMax', parseFloat(e.target.value))}
        />
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">ADX Period</label>
          <span className="text-accent font-mono text-sm">{adxParams.period}</span>
        </div>
        <input
          type="range"
          min="2"
          max="100"
          step="1"
          value={adxParams.period}
          onChange={(e) => onAdxParamChange('period', parseInt(e.target.value))}
        />
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">ATR Period</label>
          <span className="text-accent font-mono text-sm">{atrParams.period}</span>
        </div>
        <input
          type="range"
          min="2"
          max="100"
          step="1"
          value={atrParams.period}
          onChange={(e) => onAtrParamChange('period', parseInt(e.target.value))}
        />
      </div>

      <div className="slider-container">
        <div className="flex-between mb-2">
          <label className="control-label mb-0">EMA Period</label>
          <span className="text-accent font-mono text-sm">{emaParams.period}</span>
        </div>
        <input
          type="range"
          min="2"
          max="800"
          step="1"
          value={emaParams.period}
          onChange={(e) => onEmaParamChange('period', parseInt(e.target.value))}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-2">
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input
            type="checkbox"
            checked={toggles.showSar}
            onChange={(e) => onToggleChange('showSar', e.target.checked)}
          />
          Show Parabolic SAR
        </label>
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input
            type="checkbox"
            checked={toggles.showAdx}
            onChange={(e) => onToggleChange('showAdx', e.target.checked)}
          />
          Show ADX / +DI / -DI
        </label>
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input
            type="checkbox"
            checked={toggles.showAtr}
            onChange={(e) => onToggleChange('showAtr', e.target.checked)}
          />
          Show ATR
        </label>
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-secondary">Show EMA</label>
          <input
            type="checkbox"
            checked={toggles.showEma}
            onChange={(e) => onToggleChange('showEma', e.target.checked)}
            className="w-4 h-4 rounded border-glass-border bg-black/30 text-accent focus:ring-accent"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-secondary">Show PNL</label>
          <input
            type="checkbox"
            checked={toggles.showPnl}
            onChange={(e) => onToggleChange('showPnl', e.target.checked)}
            className="w-4 h-4 rounded border-glass-border bg-black/30 text-accent focus:ring-accent"
          />
        </div>
      </div>

      <div className="mt-8 p-4 bg-bg-secondary rounded-lg border border-glass-border">
        <h3 className="text-sm font-semibold text-secondary mb-2">About Parabolic SAR</h3>
        <p className="text-xs text-secondary leading-relaxed">
          The Parabolic SAR (Stop and Reverse) is a trend-following indicator. 
          The dots are below candles in an uptrend and above in a downtrend.
          Adjusting AF (Acceleration Factor) changes the sensitivity.
        </p>
      </div>

      <div className="mt-4 p-4 bg-bg-secondary rounded-lg border border-glass-border">
        <h3 className="text-sm font-semibold text-secondary mb-2">About ADX</h3>
        <p className="text-xs text-secondary leading-relaxed">
          The Average Directional Index (ADX) measures trend strength. 
          ADX values over 25 indicate a strong trend.
          It's non-directional, meaning it doesn't tell you if the trend is up or down.
        </p>
      </div>

      <div className="mt-4 p-4 bg-bg-secondary rounded-lg border border-glass-border">
        <h3 className="text-sm font-semibold text-secondary mb-2">About EMA</h3>
        <p className="text-xs text-secondary leading-relaxed">
          The Exponential Moving Average (EMA) places a greater weight and significance on the most recent data points.
          It reacts more significantly to recent price changes than a simple moving average (SMA).
        </p>
      </div>
    </div>
  );
};
