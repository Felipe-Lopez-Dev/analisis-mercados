import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";

type LineChartProps = {
  options: EChartsOption;
  height?: number;
};

const LineChart = ({ options, height = 320 }: LineChartProps) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    chart.setOption(options);

    const handleResize = () => chart.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.dispose();
    };
  }, [options]);

  return <div ref={ref} style={{ width: "100%", height }} />;
};

export default LineChart;
