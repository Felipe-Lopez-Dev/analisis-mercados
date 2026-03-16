export const mean = (values: number[]) => {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
};

export const stddev = (values: number[]) => {
  if (values.length === 0) return 0;
  const m = mean(values);
  const variance =
    values.reduce((sum, v) => sum + (v - m) * (v - m), 0) / values.length;
  return Math.sqrt(variance);
};

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const formatPct = (value: number) =>
  `${(value * 100).toFixed(2)}%`;

export const formatNum = (value: number) => value.toFixed(2);
