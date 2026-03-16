export type MarketSeriesPoint = {
  t: string;
  price: number;
};

import { assets } from "../../shared/assets";

const buildUrl = (assetId: string, timeframe: string, apiKey: string) => {
  const asset = assets.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Activo desconocido: ${assetId}`);
  }

  const base = "https://www.alphavantage.co/query";
  const isIntraday = timeframe !== "1d";
  const interval = timeframe === "15m" ? "15min" : "60min";

  if (asset.type === "equity") {
    const fn = isIntraday ? "TIME_SERIES_INTRADAY" : "TIME_SERIES_DAILY_ADJUSTED";
    const intervalParam = isIntraday ? `&interval=${interval}` : "";
    return `${base}?function=${fn}&symbol=${encodeURIComponent(
      asset.symbol
    )}${intervalParam}&outputsize=compact&apikey=${apiKey}`;
  }

  if (asset.type === "forex") {
    const fn = isIntraday ? "FX_INTRADAY" : "FX_DAILY";
    const intervalParam = isIntraday ? `&interval=${interval}` : "";
    return `${base}?function=${fn}&from_symbol=${encodeURIComponent(
      asset.from
    )}&to_symbol=${encodeURIComponent(asset.to)}${intervalParam}&outputsize=compact&apikey=${apiKey}`;
  }

  if (isIntraday) {
    return `${base}?function=CRYPTO_INTRADAY&symbol=${encodeURIComponent(
      asset.symbol
    )}&market=${encodeURIComponent(asset.market)}&interval=${interval}&apikey=${apiKey}`;
  }

  return `${base}?function=DIGITAL_CURRENCY_DAILY&symbol=${encodeURIComponent(
    asset.symbol
  )}&market=${encodeURIComponent(asset.market)}&apikey=${apiKey}`;
};

const extractSeries = (payload: Record<string, unknown>) => {
  const seriesKey = Object.keys(payload).find((key) =>
    key.toLowerCase().includes("time series")
  );
  if (!seriesKey || typeof payload[seriesKey] !== "object") {
    throw new Error("Respuesta inválida de Alpha Vantage.");
  }
  return payload[seriesKey] as Record<string, Record<string, string>>;
};

const fetchViaBrowser = async (
  assetId: string,
  timeframe: string
): Promise<MarketSeriesPoint[]> => {
  const apiKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error(
      "API de mercado no disponible. Define VITE_ALPHA_VANTAGE_API_KEY para modo web."
    );
  }

  const url = buildUrl(assetId, timeframe, apiKey);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error al consultar Alpha Vantage (${response.status}).`);
  }

  const payload = (await response.json()) as Record<string, unknown>;
  if (payload["Error Message"]) {
    throw new Error(String(payload["Error Message"]));
  }
  if (payload["Note"]) {
    throw new Error(String(payload["Note"]));
  }

  const rawSeries = extractSeries(payload);
  const entries = Object.entries(rawSeries)
    .map(([date, values]) => {
      const close =
        values["5. adjusted close"] ??
        values["4a. close (USD)"] ??
        values["4b. close (USD)"] ??
        values["4. close"];
      return close ? { t: date, price: Number(close) } : null;
    })
    .filter((item): item is MarketSeriesPoint => Boolean(item))
    .sort((a, b) => (a.t < b.t ? -1 : 1));

  return entries.slice(-260);
};

export const getMarketSeries = async (assetId: string, timeframe: string) => {
  if (window.marketApi) {
    return window.marketApi.getSeries(assetId, timeframe);
  }
  return fetchViaBrowser(assetId, timeframe);
};
