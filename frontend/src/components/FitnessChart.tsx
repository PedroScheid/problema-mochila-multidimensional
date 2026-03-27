import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { GeneticResult } from "../types";

interface Props {
  result: GeneticResult;
}

export default function FitnessChart({ result }: Props) {
  const data = result.fitnessHistory.map((best, i) => ({
    gen: i + 1,
    "Melhor fitness": best,
    "Fitness médio": result.avgFitnessHistory[i] ?? best,
  }));

  // Downsample if too many points for readability (> 200 gens)
  const step = Math.ceil(data.length / 200);
  const displayed = step > 1 ? data.filter((_, i) => i % step === 0) : data;

  return (
    <div className="chart-container">
      <h3 className="chart-title">Evolução do Fitness por Geração</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart
          data={displayed}
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="gen"
            label={{ value: "Geração", position: "insideBottom", offset: -2 }}
            tick={{ fontSize: 11 }}
          />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(v) =>
              `R$ ${Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
            }
            labelFormatter={(l) => `Geração ${l}`}
          />
          <Legend verticalAlign="top" />
          <Line
            type="monotone"
            dataKey="Melhor fitness"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="Fitness médio"
            stroke="#f59e0b"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
