import { assets } from "../shared/assets";
import { fetchAlphaVantageSeries } from "./providers/alphaVantage";
const cache = new Map();
const CACHE_TTL_MS = 1000 * 60 * 3;
const getAsset = (assetId) => {
    const asset = assets.find((item) => item.id === assetId);
    if (!asset) {
        throw new Error(`Activo desconocido: ${assetId}`);
    }
    return asset;
};
export const getSeriesForAsset = async (assetId, timeframe) => {
    const cacheKey = `${assetId}:${timeframe}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return cached.series;
    }
    const asset = getAsset(assetId);
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    if (!apiKey) {
        throw new Error("Falta ALPHA_VANTAGE_API_KEY en las variables de entorno.");
    }
    const series = await fetchAlphaVantageSeries(asset, apiKey, timeframe);
    cache.set(cacheKey, { timestamp: Date.now(), series });
    return series;
};
