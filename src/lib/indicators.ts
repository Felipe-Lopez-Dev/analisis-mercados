export const sma = (values: number[], window: number) => {
  const result: Array<number | null> = [];
  for (let i = 0; i < values.length; i += 1) {
    if (i + 1 < window) {
      result.push(null);
      continue;
    }
    const slice = values.slice(i + 1 - window, i + 1);
    const avg = slice.reduce((sum, v) => sum + v, 0) / window;
    result.push(avg);
  }
  return result;
};

export const ema = (values: number[], window: number) => {
  const result: Array<number | null> = [];
  const k = 2 / (window + 1);
  let prev: number | null = null;

  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (i + 1 < window) {
      result.push(null);
      continue;
    }
    if (prev === null) {
      const slice = values.slice(i + 1 - window, i + 1);
      prev = slice.reduce((sum, v) => sum + v, 0) / window;
    } else {
      prev = value * k + prev * (1 - k);
    }
    result.push(prev);
  }
  return result;
};

export const rsi = (values: number[], window: number) => {
  const result: Array<number | null> = [];
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < values.length; i += 1) {
    if (i === 0) {
      result.push(null);
      continue;
    }
    const change = values[i] - values[i - 1];
    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);

    if (i < window) {
      avgGain += gain;
      avgLoss += loss;
      result.push(null);
      continue;
    }

    if (i === window) {
      avgGain = (avgGain + gain) / window;
      avgLoss = (avgLoss + loss) / window;
    } else {
      avgGain = (avgGain * (window - 1) + gain) / window;
      avgLoss = (avgLoss * (window - 1) + loss) / window;
    }

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsiValue = 100 - 100 / (1 + rs);
    result.push(rsiValue);
  }
  return result;
};

export const macd = (
  values: number[],
  fast = 12,
  slow = 26,
  signal = 9
) => {
  const fastEma = ema(values, fast);
  const slowEma = ema(values, slow);
  const macdLine: Array<number | null> = values.map((_, i) => {
    if (fastEma[i] === null || slowEma[i] === null) return null;
    return (fastEma[i] as number) - (slowEma[i] as number);
  });
  const macdValues = macdLine.map((v) => v ?? 0);
  const signalLine = ema(macdValues, signal);
  const histogram: Array<number | null> = macdLine.map((v, i) => {
    if (v === null || signalLine[i] === null) return null;
    return v - (signalLine[i] as number);
  });

  return { macdLine, signalLine, histogram };
};
