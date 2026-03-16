import { mean, stddev } from "./utils";

export type BacktestResult = {
  equityCurve: number[];
  positions: number[];
  returns: number[];
  roi: number;
  maxDrawdown: number;
  sharpe: number;
};

export const smaCrossover = (
  prices: number[],
  fastSma: Array<number | null>,
  slowSma: Array<number | null>
): BacktestResult => {
  const positions: number[] = [];
  const returns: number[] = [];
  const equityCurve: number[] = [];

  let equity = 1;
  let peak = 1;
  let maxDrawdown = 0;

  for (let i = 0; i < prices.length; i += 1) {
    const fast = fastSma[i];
    const slow = slowSma[i];
    const position = fast !== null && slow !== null && fast > slow ? 1 : 0;
    positions.push(position);

    if (i === 0) {
      returns.push(0);
      equityCurve.push(equity);
      continue;
    }

    const dailyReturn = prices[i] / prices[i - 1] - 1;
    const strategyReturn = positions[i - 1] * dailyReturn;
    returns.push(strategyReturn);
    equity *= 1 + strategyReturn;
    equityCurve.push(equity);
    peak = Math.max(peak, equity);
    const drawdown = (equity - peak) / peak;
    maxDrawdown = Math.min(maxDrawdown, drawdown);
  }

  const avgReturn = mean(returns.slice(1));
  const vol = stddev(returns.slice(1));
  const sharpe = vol === 0 ? 0 : (avgReturn / vol) * Math.sqrt(252);

  return {
    equityCurve,
    positions,
    returns,
    roi: equity - 1,
    maxDrawdown,
    sharpe,
  };
};
