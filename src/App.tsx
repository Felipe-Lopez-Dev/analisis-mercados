import { useEffect, useMemo, useState } from "react";
import LineChart from "./components/LineChart";
import { ema, macd, rsi, sma } from "./lib/indicators";
import { linearRegression, classifyTrend, forecastNext } from "./lib/predict";
import { smaCrossover } from "./lib/backtest";
import { clamp, formatNum, formatPct } from "./lib/utils";
import { assets } from "../shared/assets";
import { getMarketSeries, type MarketSeriesPoint } from "./lib/marketApi";

const App = () => {
  const [selectedAsset, setSelectedAsset] = useState("sp500");
  const [series, setSeries] = useState<MarketSeriesPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState("1d");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [smaFast, setSmaFast] = useState(20);
  const [smaSlow, setSmaSlow] = useState(50);
  const [emaWindow, setEmaWindow] = useState(21);
  const [rsiWindow, setRsiWindow] = useState(14);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    getMarketSeries(selectedAsset, timeframe)
      .then((data) => {
        if (!isActive) return;
        setSeries(data);
        if (data.length > 0) {
          const last = data[data.length - 1].t.slice(0, 10);
          const first = data[0].t.slice(0, 10);
          setEndDate(last);
          setStartDate(first);
        }
      })
      .catch((err: Error) => {
        if (!isActive) return;
        setError(err.message);
        setSeries([]);
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [selectedAsset, timeframe]);

  const filteredSeries = useMemo(() => {
    if (!startDate || !endDate) return series;
    return series.filter((point) => {
      const dateOnly = point.t.slice(0, 10);
      return dateOnly >= startDate && dateOnly <= endDate;
    });
  }, [series, startDate, endDate]);

  const prices = filteredSeries.map((p) => p.price);
  const smaFastValues = sma(prices, smaFast);
  const smaSlowValues = sma(prices, smaSlow);
  const emaValues = ema(prices, emaWindow);
  const rsiValues = rsi(prices, rsiWindow);
  const macdValues = macd(prices);

  const regression = linearRegression(prices);
  const trendLabel = classifyTrend(regression.slope);
  const forecast = forecastNext(prices.length - 1, regression);
  const backtest = smaCrossover(prices, smaFastValues, smaSlowValues);

  const priceChart = useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      legend: { data: ["Precio", `SMA ${smaFast}`, `SMA ${smaSlow}`, `EMA ${emaWindow}`] },
      xAxis: { type: "category", data: filteredSeries.map((p) => p.t) },
      yAxis: { type: "value", scale: true },
      series: [
        { name: "Precio", type: "line", data: prices, smooth: true, lineStyle: { width: 2 } },
        { name: `SMA ${smaFast}`, type: "line", data: smaFastValues, smooth: true },
        { name: `SMA ${smaSlow}`, type: "line", data: smaSlowValues, smooth: true },
        { name: `EMA ${emaWindow}`, type: "line", data: emaValues, smooth: true },
      ],
    }),
    [
      filteredSeries,
      prices,
      smaFastValues,
      smaSlowValues,
      emaValues,
      smaFast,
      smaSlow,
      emaWindow,
    ]
  );

  const indicatorChart = useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      legend: { data: ["RSI", "MACD", "Signal", "Histograma"] },
      xAxis: { type: "category", data: filteredSeries.map((p) => p.t) },
      yAxis: { type: "value", scale: true },
      series: [
        { name: "RSI", type: "line", data: rsiValues, smooth: true },
        { name: "MACD", type: "line", data: macdValues.macdLine, smooth: true },
        { name: "Signal", type: "line", data: macdValues.signalLine, smooth: true },
        {
          name: "Histograma",
          type: "bar",
          data: macdValues.histogram,
          itemStyle: { opacity: 0.6 },
        },
      ],
    }),
    [filteredSeries, rsiValues, macdValues]
  );

  const equityChart = useMemo(
    () => ({
      tooltip: { trigger: "axis" },
      legend: { data: ["Equity Curve"] },
      xAxis: { type: "category", data: filteredSeries.map((p) => p.t) },
      yAxis: { type: "value", scale: true },
      series: [
        {
          name: "Equity Curve",
          type: "line",
          data: backtest.equityCurve,
          smooth: true,
          lineStyle: { width: 2 },
        },
      ],
    }),
    [filteredSeries, backtest]
  );

  const handleExportCsv = () => {
    if (filteredSeries.length === 0) return;
    const rows = filteredSeries.map((point, index) => ({
      date: point.t,
      price: prices[index],
      smaFast: smaFastValues[index] ?? "",
      smaSlow: smaSlowValues[index] ?? "",
      ema: emaValues[index] ?? "",
      rsi: rsiValues[index] ?? "",
      macd: macdValues.macdLine[index] ?? "",
      signal: macdValues.signalLine[index] ?? "",
      histogram: macdValues.histogram[index] ?? "",
      equity: backtest.equityCurve[index] ?? "",
    }));

    const header = [
      "date",
      "price",
      "sma_fast",
      "sma_slow",
      "ema",
      "rsi",
      "macd",
      "signal",
      "histogram",
      "equity_curve",
    ];

    const csv = [
      header.join(","),
      ...rows.map((row) =>
        [
          row.date,
          row.price,
          row.smaFast,
          row.smaSlow,
          row.ema,
          row.rsi,
          row.macd,
          row.signal,
          row.histogram,
          row.equity,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedAsset}_${timeframe}_${startDate}_${endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Analizador de Mercado</p>
          <h1>Activos reales + Indicadores + Backtesting</h1>
          <p className="subtitle">
            Selecciona un activo real y analiza tendencia, momentum y riesgo.
          </p>
        </div>
        <div className="hero-card">
          <div className="metric">
            <span>Tendencia</span>
            <strong>{trendLabel}</strong>
          </div>
          <div className="metric">
            <span>R2</span>
            <strong>{formatNum(regression.r2)}</strong>
          </div>
          <div className="metric">
            <span>Proximo valor</span>
            <strong>{formatNum(forecast)}</strong>
          </div>
        </div>
      </header>

      <section className="panel top-bar">
        <div className="top-bar-content">
          <div>
            <h2>Universo de activos</h2>
            <p className="muted">
              Elige un activo principal. Por defecto se muestra S&P 500 (SPY).
            </p>
          </div>
          <div className="selector">
            <label>
              Activo
              <select
                value={selectedAsset}
                onChange={(e) => setSelectedAsset(e.target.value)}
              >
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="selector">
            <label>
              Timeframe
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1d">1d</option>
                <option value="1h">1h</option>
                <option value="15m">15m</option>
              </select>
            </label>
          </div>
          <div className="selector">
            <label>
              Desde
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>
          </div>
          <div className="selector">
            <label>
              Hasta
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>
          <div className="selector">
            <label>
              CSV
              <button
                className="btn"
                type="button"
                onClick={handleExportCsv}
                disabled={filteredSeries.length === 0}
              >
                Exportar
              </button>
            </label>
          </div>
        </div>
        {loading && <div className="status">Cargando datos de mercado...</div>}
        {error && <div className="status error">{error}</div>}
      </section>

      <section className="panel">
        <h2>Indicadores</h2>
        <div className="grid">
          <label>
            SMA rapida
            <input
              type="number"
              value={smaFast}
              onChange={(e) => setSmaFast(clamp(Number(e.target.value), 2, 200))}
            />
          </label>
          <label>
            SMA lenta
            <input
              type="number"
              value={smaSlow}
              onChange={(e) => setSmaSlow(clamp(Number(e.target.value), 5, 300))}
            />
          </label>
          <label>
            EMA
            <input
              type="number"
              value={emaWindow}
              onChange={(e) => setEmaWindow(clamp(Number(e.target.value), 2, 200))}
            />
          </label>
          <label>
            RSI
            <input
              type="number"
              value={rsiWindow}
              onChange={(e) => setRsiWindow(clamp(Number(e.target.value), 2, 60))}
            />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Precio e indicadores</h2>
        <LineChart options={priceChart} height={360} />
        <LineChart options={indicatorChart} height={300} />
      </section>

      <section className="panel">
        <h2>Backtesting y riesgo</h2>
        <div className="metrics-row">
          <div className="metric-card">
            <span>ROI</span>
            <strong>{formatPct(backtest.roi)}</strong>
          </div>
          <div className="metric-card">
            <span>Max drawdown</span>
            <strong>{formatPct(backtest.maxDrawdown)}</strong>
          </div>
          <div className="metric-card">
            <span>Sharpe</span>
            <strong>{formatNum(backtest.sharpe)}</strong>
          </div>
        </div>
        <LineChart options={equityChart} height={280} />
      </section>
    </div>
  );
};

export default App;
