export type AssetDefinition =
  | {
      id: string;
      name: string;
      type: "equity";
      symbol: string;
      market?: string;
    }
  | {
      id: string;
      name: string;
      type: "forex";
      from: string;
      to: string;
    }
  | {
      id: string;
      name: string;
      type: "crypto";
      symbol: string;
      market: string;
    };

export const assets: AssetDefinition[] = [
  { id: "sp500", name: "S&P 500 (SPY)", type: "equity", symbol: "SPY" },
  { id: "nasdaq100", name: "Nasdaq 100 (QQQ)", type: "equity", symbol: "QQQ" },
  { id: "dow", name: "Dow Jones (DIA)", type: "equity", symbol: "DIA" },
  { id: "russell2000", name: "Russell 2000 (IWM)", type: "equity", symbol: "IWM" },
  { id: "emerging", name: "Emerging Markets (EEM)", type: "equity", symbol: "EEM" },
  { id: "developed", name: "Developed Markets (VEA)", type: "equity", symbol: "VEA" },
  { id: "gold", name: "Gold (GLD)", type: "equity", symbol: "GLD" },
  { id: "silver", name: "Silver (SLV)", type: "equity", symbol: "SLV" },
  { id: "oil", name: "Oil (USO)", type: "equity", symbol: "USO" },
  { id: "treasury20y", name: "Treasury 20Y (TLT)", type: "equity", symbol: "TLT" },
  { id: "highYield", name: "High Yield (HYG)", type: "equity", symbol: "HYG" },
  { id: "investmentGrade", name: "Investment Grade (LQD)", type: "equity", symbol: "LQD" },
  { id: "reit", name: "REITs (VNQ)", type: "equity", symbol: "VNQ" },
  { id: "financials", name: "Financials (XLF)", type: "equity", symbol: "XLF" },
  { id: "technology", name: "Technology (XLK)", type: "equity", symbol: "XLK" },
  { id: "energy", name: "Energy (XLE)", type: "equity", symbol: "XLE" },
  { id: "consumerDisc", name: "Consumer Discr. (XLY)", type: "equity", symbol: "XLY" },
  { id: "consumerStaples", name: "Consumer Staples (XLP)", type: "equity", symbol: "XLP" },
  { id: "utilities", name: "Utilities (XLU)", type: "equity", symbol: "XLU" },
  { id: "healthcare", name: "Healthcare (XLV)", type: "equity", symbol: "XLV" },
  { id: "industrials", name: "Industrials (XLI)", type: "equity", symbol: "XLI" },
  { id: "btc", name: "Bitcoin (BTC)", type: "crypto", symbol: "BTC", market: "USD" },
  { id: "eth", name: "Ethereum (ETH)", type: "crypto", symbol: "ETH", market: "USD" },
  { id: "sol", name: "Solana (SOL)", type: "crypto", symbol: "SOL", market: "USD" },
  { id: "ada", name: "Cardano (ADA)", type: "crypto", symbol: "ADA", market: "USD" },
  { id: "eurusd", name: "EUR/USD", type: "forex", from: "EUR", to: "USD" },
  { id: "gbpusd", name: "GBP/USD", type: "forex", from: "GBP", to: "USD" },
  { id: "usdjpy", name: "USD/JPY", type: "forex", from: "USD", to: "JPY" },
  { id: "audusd", name: "AUD/USD", type: "forex", from: "AUD", to: "USD" },
  { id: "usdcad", name: "USD/CAD", type: "forex", from: "USD", to: "CAD" },
];
