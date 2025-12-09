import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, CandlestickSeries, LineSeries, AreaSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import type { Kline, ADXData, ATRData, EMAData, PNLData, IndicatorToggles } from '../types';
import type { SARResult } from '../utils/sar';

interface ChartProps {
  klines: Kline[];
  sarData: SARResult[];
  adxData: ADXData[];
  atrData: ATRData[];
  emaData: EMAData[];
  pnlData?: PNLData[];
  toggles: IndicatorToggles;
}

export const Chart: React.FC<ChartProps> = ({ 
  klines, 
  sarData, 
  adxData, 
  atrData, 
  emaData,
  pnlData,
  toggles 
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const sarSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  // SAR markers are added to candleSeriesRef, so no separate series needed.
  
  const adxSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const atrSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const pnlSeriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    // Main Candlestick Series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    });
    candleSeriesRef.current = candleSeries;

    // SAR Series
    const sarSeries = chart.addSeries(LineSeries, {
      color: '#38bdf8',
      lineWidth: 2,
      lineVisible: false,
      lastValueVisible: false,
      priceLineVisible: false,
      pointMarkersVisible: true,
      pointMarkersRadius: 3,
    });
    sarSeriesRef.current = sarSeries;

    // EMA Series
    const emaSeries = chart.addSeries(LineSeries, {
      color: '#a855f7', // Purple
      lineWidth: 2,
    });
    emaSeriesRef.current = emaSeries;

    // ADX Series (Pane 1)
    const adxSeries = chart.addSeries(LineSeries, {
      color: '#38bdf8',
      lineWidth: 2,
      priceScaleId: 'adx',
    });
    adxSeriesRef.current = adxSeries;
    
    // ATR Series (Pane 2)
    const atrSeries = chart.addSeries(LineSeries, {
      color: '#fbbf24',
      lineWidth: 2,
      priceScaleId: 'atr',
    });
    atrSeriesRef.current = atrSeries;

    // PNL Series (Pane 3)
    const pnlSeries = chart.addSeries(AreaSeries, {
      lineColor: '#22c55e',
      topColor: 'rgba(34, 197, 94, 0.3)',
      bottomColor: 'rgba(34, 197, 94, 0.05)',
      lineWidth: 2,
      priceScaleId: 'pnl',
    });
    pnlSeriesRef.current = pnlSeries;

    // Configuring Panes
    chart.priceScale('adx').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    chart.priceScale('atr').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    chart.priceScale('pnl').applyOptions({
       scaleMargins: {
        top: 0.8, 
        bottom: 0,
      },
    });
    
    // Default Price Scale (Main Chart)
    chart.priceScale('right').applyOptions({
      scaleMargins: {
        top: 0.1,
        bottom: 0.3, // Make room for indicators
      },
    });

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  // Update Data
  useEffect(() => {
    if (!candleSeriesRef.current || !adxSeriesRef.current || !atrSeriesRef.current || !emaSeriesRef.current || !pnlSeriesRef.current || !chartRef.current) return;

    // Update Candles
    const candleData = klines.map(k => ({
      time: k.time / 1000 as UTCTimestamp,
      open: k.open,
      high: k.high,
      low: k.low,
      close: k.close,
    }));
    candleSeriesRef.current.setData(candleData);

    // Update SAR
    if (toggles.showSar && sarSeriesRef.current) {
      const sarLineData = sarData.map(s => ({
        time: s.time / 1000 as UTCTimestamp,
        value: s.value,
      }));
      sarSeriesRef.current.setData(sarLineData);
    } else if (sarSeriesRef.current) {
      sarSeriesRef.current.setData([]);
    }

    // Update EMA
    if (toggles.showEma && emaData.length > 0) {
      const lineData = emaData.map(d => ({
        time: d.time / 1000 as UTCTimestamp,
        value: d.value,
      }));
      emaSeriesRef.current.setData(lineData);
    } else {
      emaSeriesRef.current.setData([]);
    }

    // Update ADX
    if (toggles.showAdx && adxData.length > 0) {
      const lineData = adxData.map(d => ({
        time: d.time / 1000 as UTCTimestamp,
        value: d.adx, // Using ADX value
      }));
      adxSeriesRef.current.setData(lineData);
      chartRef.current.priceScale('adx').applyOptions({
        visible: true,
        scaleMargins: {
          top: 0.75,
          bottom: 0.05,
        }
      });
    } else {
      adxSeriesRef.current.setData([]);
      chartRef.current.priceScale('adx').applyOptions({ visible: false });
    }

    // Update ATR
    if (toggles.showAtr && atrData.length > 0) {
      const lineData = atrData.map(d => ({
        time: d.time / 1000 as UTCTimestamp,
        value: d.atr,
      }));
      atrSeriesRef.current.setData(lineData);
      
      const adxVisible = toggles.showAdx && adxData.length > 0;
      
      chartRef.current.priceScale('atr').applyOptions({
        visible: true,
        scaleMargins: {
          top: adxVisible ? 0.85 : 0.75, 
          bottom: 0, 
        }
      });
      
      if (adxVisible) {
          chartRef.current.priceScale('adx').applyOptions({ scaleMargins: { top: 0.7, bottom: 0.15 } });
          chartRef.current.priceScale('atr').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
      } else {
          chartRef.current.priceScale('atr').applyOptions({ scaleMargins: { top: 0.75, bottom: 0 } });
      }

    } else {
      atrSeriesRef.current.setData([]);
      chartRef.current.priceScale('atr').applyOptions({ visible: false });
    }

    // Update PNL
    if (toggles.showPnl && pnlData && pnlData.length > 0) {
        const areaData = pnlData.map(d => ({
            time: d.time / 1000 as UTCTimestamp,
            value: d.value
        }));
        pnlSeriesRef.current.setData(areaData);
        
        const adxVisible = toggles.showAdx && adxData.length > 0;
        const atrVisible = toggles.showAtr && atrData.length > 0;
        
        // Simple stacking logic:
        // Top 70% is Main Chart
        // Bottom 30% is for 1-3 indicators.
        // If 1 indicator: Top 0.75, Bottom 0
        // If 2 indicators: Top 0.7, Bottom 0.15; Top 0.85, Bottom 0
        // If 3 indicators: Top 0.7, Bottom 0.2; Top 0.8, Bottom 0.1; Top 0.9, Bottom 0
        
        let paneHeight = 0.25; 
        let startTop = 0.75;

        // If many indicators, squash them a bit
        const count = (adxVisible ? 1 : 0) + (atrVisible ? 1 : 0) + 1; // +1 for PNL
        if (count == 2) { paneHeight = 0.15; startTop = 0.7; }
        if (count == 3) { paneHeight = 0.10; startTop = 0.7; }

        let currentTop = startTop;

        if (adxVisible) {
             chartRef.current.priceScale('adx').applyOptions({ scaleMargins: { top: currentTop, bottom: 1 - (currentTop + paneHeight) } });
             currentTop += paneHeight;
        }
        if (atrVisible) {
             chartRef.current.priceScale('atr').applyOptions({ scaleMargins: { top: currentTop, bottom: 1 - (currentTop + paneHeight) } });
             currentTop += paneHeight;
        }
        
        chartRef.current.priceScale('pnl').applyOptions({ 
            visible: true,
            scaleMargins: { top: currentTop, bottom: 0 }
        });
        
    } else {
        pnlSeriesRef.current.setData([]);
        chartRef.current.priceScale('pnl').applyOptions({ visible: false });
    }

  }, [klines, sarData, adxData, atrData, emaData, pnlData, toggles]);

  return <div ref={chartContainerRef} className="chart-container" />;
};