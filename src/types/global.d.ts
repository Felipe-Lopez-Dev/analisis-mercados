import type { MarketSeriesPoint } from "../lib/marketApi";

declare global {
  interface Window {
    marketApi?: {
      getSeries: (assetId: string, timeframe: string) => Promise<MarketSeriesPoint[]>;
    };
  }
}

export {};
