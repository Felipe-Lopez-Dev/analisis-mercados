const buildUrl = (asset, apiKey, timeframe) => {
    const base = "https://www.alphavantage.co/query";
    const isIntraday = timeframe !== "1d";
    const interval = timeframe === "15m" ? "15min" : "60min";
    if (asset.type === "equity") {
        const fn = isIntraday ? "TIME_SERIES_INTRADAY" : "TIME_SERIES_DAILY_ADJUSTED";
        const intervalParam = isIntraday ? `&interval=${interval}` : "";
        return `${base}?function=${fn}&symbol=${encodeURIComponent(asset.symbol)}${intervalParam}&outputsize=compact&apikey=${apiKey}`;
    }
    if (asset.type === "forex") {
        const fn = isIntraday ? "FX_INTRADAY" : "FX_DAILY";
        const intervalParam = isIntraday ? `&interval=${interval}` : "";
        return `${base}?function=${fn}&from_symbol=${encodeURIComponent(asset.from)}&to_symbol=${encodeURIComponent(asset.to)}${intervalParam}&outputsize=compact&apikey=${apiKey}`;
    }
    if (isIntraday) {
        return `${base}?function=CRYPTO_INTRADAY&symbol=${encodeURIComponent(asset.symbol)}&market=${encodeURIComponent(asset.market)}&interval=${interval}&apikey=${apiKey}`;
    }
    return `${base}?function=DIGITAL_CURRENCY_DAILY&symbol=${encodeURIComponent(asset.symbol)}&market=${encodeURIComponent(asset.market)}&apikey=${apiKey}`;
};
const extractSeries = (payload) => {
    const seriesKey = Object.keys(payload).find((key) => key.toLowerCase().includes("time series"));
    if (seriesKey && payload[seriesKey] && typeof payload[seriesKey] === "object") {
        return payload[seriesKey];
    }
    throw new Error("Respuesta inválida de Alpha Vantage.");
};
export const fetchAlphaVantageSeries = async (asset, apiKey, timeframe) => {
    const url = buildUrl(asset, apiKey, timeframe);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Error al consultar Alpha Vantage (${response.status}).`);
    }
    const payload = (await response.json());
    if (payload["Error Message"]) {
        throw new Error(String(payload["Error Message"]));
    }
    if (payload["Note"]) {
        throw new Error(String(payload["Note"]));
    }
    const rawSeries = extractSeries(payload);
    const entries = Object.entries(rawSeries)
        .map(([date, values]) => {
        const close = values["5. adjusted close"] ??
            values["4a. close (USD)"] ??
            values["4b. close (USD)"] ??
            values["4. close"];
        return close ? { t: date, price: Number(close) } : null;
    })
        .filter((item) => Boolean(item))
        .sort((a, b) => (a.t < b.t ? -1 : 1));
    return entries.slice(-260);
};
