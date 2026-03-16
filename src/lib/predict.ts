export type LinearRegressionResult = {
  slope: number;
  intercept: number;
  r2: number;
};

export const linearRegression = (values: number[]): LinearRegressionResult => {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0, r2: 0 };

  const xMean = (n - 1) / 2;
  const yMean = values.reduce((sum, v) => sum + v, 0) / n;

  let num = 0;
  let den = 0;
  let ssTot = 0;
  let ssRes = 0;

  for (let i = 0; i < n; i += 1) {
    const x = i;
    const y = values[i];
    num += (x - xMean) * (y - yMean);
    den += (x - xMean) ** 2;
  }

  const slope = den === 0 ? 0 : num / den;
  const intercept = yMean - slope * xMean;

  for (let i = 0; i < n; i += 1) {
    const predicted = slope * i + intercept;
    ssTot += (values[i] - yMean) ** 2;
    ssRes += (values[i] - predicted) ** 2;
  }

  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;

  return { slope, intercept, r2 };
};

export const classifyTrend = (slope: number, threshold = 0.0005) => {
  if (slope > threshold) return "Alcista";
  if (slope < -threshold) return "Bajista";
  return "Lateral";
};

export const forecastNext = (lastIndex: number, model: LinearRegressionResult) =>
  model.slope * (lastIndex + 1) + model.intercept;
