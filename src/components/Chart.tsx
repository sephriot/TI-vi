import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import { createChart, ColorType, LineSeries, CandlestickSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import type { Kline, ADXData, ATRData, EMAData, IndicatorToggles } from '../types';
import type { SARResult } from '../utils/sar';

interface ChartProps {
  klines: Kline[];
  sarData: SARResult[];
  adxData: ADXData[];
  atrData: ATRData[];
  emaData: EMAData[];
  toggles: IndicatorToggles;
}

export const Chart: FC<ChartProps> = ({ klines, sarData, adxData, atrData, emaData, toggles }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const sarSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const adxSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const pdiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const mdiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const atrSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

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
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    });

    const sarSeries = chart.addSeries(LineSeries, {
      color: '#38bdf8',
      lineWidth: 2,
      lineVisible: false,
      lastValueVisible: false,
      priceLineVisible: false,
      pointMarkersVisible: true,
      pointMarkersRadius: 3,
    });
    
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    });

    const emaSeries = chart.addSeries(LineSeries, {
      color: '#c084fc',
      lineWidth: 2,
    });

    // Initial data population
    if (klines.length > 0) {
      const data = klines.map(k => ({
        time: k.time as UTCTimestamp,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
      }));
      candlestickSeries.setData(data);
    }

    if (sarData.length > 0) {
      const data = sarData.map(item => ({
        time: item.time as UTCTimestamp,
        value: item.value,
      }));
      sarSeries.setData(toggles.showSar ? data : []);
      sarSeries.applyOptions({ visible: toggles.showSar });
    }

    if (emaData.length > 0) {
      const data = emaData.map(item => ({
        time: item.time as UTCTimestamp,
        value: item.value,
      }));
      emaSeries.setData(toggles.showEma ? data : []);
      emaSeries.applyOptions({ visible: toggles.showEma });
    }
    
    let adxSeries: ISeriesApi<'Line'> | null = null;
    let pdiSeries: ISeriesApi<'Line'> | null = null;
    let mdiSeries: ISeriesApi<'Line'> | null = null;

    if (toggles.showAdx) {
      const adxPane = chart.addPane();
      adxPane.setHeight(140);

      adxSeries = adxPane.addSeries(LineSeries, {
        color: '#38bdf8',
        lineWidth: 2,
      });

      pdiSeries = adxPane.addSeries(LineSeries, {
        color: '#22c55e',
        lineWidth: 1,
      });

      mdiSeries = adxPane.addSeries(LineSeries, {
        color: '#ef4444',
        lineWidth: 1,
      });

      if (adxData.length > 0) {
        const adxLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.adx }));
        const pdiLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.pdi }));
        const mdiLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.mdi }));
        
        adxSeries.setData(adxLine);
        pdiSeries.setData(pdiLine);
        mdiSeries.setData(mdiLine);
      }
    }

    let atrSeries: ISeriesApi<'Line'> | null = null;

    if (toggles.showAtr) {
      const atrPane = chart.addPane();
      atrPane.setHeight(120);

      atrSeries = atrPane.addSeries(LineSeries, {
        color: '#fbbf24',
        lineWidth: 2,
      });

      if (atrData.length > 0) {
        const data = atrData.map(d => ({ time: d.time as UTCTimestamp, value: d.atr }));
        atrSeries.setData(data);
      }
    }

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;
    sarSeriesRef.current = sarSeries;
    adxSeriesRef.current = adxSeries;
    pdiSeriesRef.current = pdiSeries;
    mdiSeriesRef.current = mdiSeries;
    atrSeriesRef.current = atrSeries;
    emaSeriesRef.current = emaSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth, height: chartContainerRef.current.clientHeight });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toggles.showAdx, toggles.showAtr]);

  useEffect(() => {
    if (candlestickSeriesRef.current && klines.length > 0) {
      const data = klines.map(k => ({
        time: k.time as UTCTimestamp,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
      }));
      candlestickSeriesRef.current.setData(data);
    }
  }, [klines]);

  useEffect(() => {
    if (sarSeriesRef.current && sarData.length > 0) {
      sarSeriesRef.current.applyOptions({ visible: toggles.showSar });
      const data = sarData.map(item => ({
        time: item.time as UTCTimestamp,
        value: item.value,
      }));
      sarSeriesRef.current.setData(toggles.showSar ? data : []);
    }
  }, [sarData, toggles.showSar]);

  useEffect(() => {
    if (emaSeriesRef.current && emaData.length > 0) {
      emaSeriesRef.current.applyOptions({ visible: toggles.showEma });
      const data = emaData.map(item => ({
        time: item.time as UTCTimestamp,
        value: item.value,
      }));
      emaSeriesRef.current.setData(toggles.showEma ? data : []);
    }
  }, [emaData, toggles.showEma]);
  
  useEffect(() => {
    if (adxSeriesRef.current && pdiSeriesRef.current && mdiSeriesRef.current && adxData.length > 0) {
      const visible = toggles.showAdx;
      adxSeriesRef.current.applyOptions({ visible });
      pdiSeriesRef.current.applyOptions({ visible });
      mdiSeriesRef.current.applyOptions({ visible });
      const adxLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.adx }));
      const pdiLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.pdi }));
      const mdiLine = adxData.map(d => ({ time: d.time as UTCTimestamp, value: d.mdi }));
      
      adxSeriesRef.current.setData(visible ? adxLine : []);
      pdiSeriesRef.current.setData(visible ? pdiLine : []);
      mdiSeriesRef.current.setData(visible ? mdiLine : []);
    }
  }, [adxData, toggles.showAdx]);

  useEffect(() => {
    if (atrSeriesRef.current && atrData.length > 0) {
      const visible = toggles.showAtr;
      atrSeriesRef.current.applyOptions({ visible });
      const data = atrData.map(d => ({ time: d.time as UTCTimestamp, value: d.atr }));
      atrSeriesRef.current.setData(visible ? data : []);
    }
  }, [atrData, toggles.showAtr]);

  return <div ref={chartContainerRef} className="chart-container" />;
};
