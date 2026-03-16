export type SeriesPoint = {
  t: number;
  price: number;
};

export type SeriesParams = {
  length: number;
  startPrice: number;
  trend: number;
  volatility: number;
  noise: number;
  seed: number;
};

type Rng = () => number;

const createRng = (seed: number): Rng => {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

const randn = (rng: Rng) => {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
};

export const generatePriceSeries = ({
  length,
  startPrice,
  trend,
  volatility,
  noise,
  seed,
}: SeriesParams): SeriesPoint[] => {
  const rng = createRng(seed);
  const series: SeriesPoint[] = [];
  let price = startPrice;

  for (let t = 0; t < length; t += 1) {
    const drift = trend;
    const shock = volatility * randn(rng);
    const randomNoise = noise * (rng() - 0.5);
    const delta = drift + shock + randomNoise;
    price = Math.max(0.01, price * (1 + delta));
    series.push({ t, price });
  }

  return series;
};
