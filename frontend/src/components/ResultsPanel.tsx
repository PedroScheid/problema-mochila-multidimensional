import type { GeneticResult, AStarResult, Item } from "../types";
import FitnessChart from "./FitnessChart";

interface Props {
  items: Item[];
  capacity: number;
  gaResult: GeneticResult | null;
  astarResult: AStarResult | null;
  gaError: string | null;
  astarError: string | null;
  gaLoading: boolean;
  astarLoading: boolean;
}

function fmt(n: number) {
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function WeightBar({ used, capacity }: { used: number; capacity: number }) {
  const pct = Math.min((used / capacity) * 100, 100);
  const color = pct > 95 ? "#16a34a" : pct > 70 ? "#2563eb" : "#6b7280";
  return (
    <div className="weight-bar-wrap">
      <div className="weight-bar-track">
        <div
          className="weight-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="weight-bar-label" style={{ color }}>
        {fmt(used)} / {fmt(capacity)} kg ({pct.toFixed(1)}%)
      </span>
    </div>
  );
}

function ResultCard({
  title,
  colorClass,
  result,
  capacity,
  items,
  extra,
}: {
  title: string;
  colorClass: string;
  result: GeneticResult | AStarResult;
  capacity: number;
  items: Item[];
  extra?: React.ReactNode;
}) {
  const selected = items.filter((_, i) => result.selectedItems.includes(i));
  return (
    <div className={`result-card ${colorClass}`}>
      <h3 className="result-card-title">{title}</h3>

      <div className="result-stats">
        <div className="stat">
          <span className="stat-label">Valor total</span>
          <span className="stat-value">R$ {fmt(result.bestValue)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Tempo</span>
          <span className="stat-value">
            {result.executionTime.toFixed(1)} ms
          </span>
        </div>
      </div>

      <div className="stat-weight">
        <span className="stat-label">Capacidade utilizada</span>
        <WeightBar used={result.bestWeight} capacity={capacity} />
      </div>

      {extra}

      <div className="result-items">
        <span className="stat-label">
          Itens selecionados ({selected.length})
        </span>
        <ul className="selected-list">
          {selected.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <span className="item-meta">
                {item.weight}kg · R$ {fmt(item.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ComparisonCard({
  gaResult,
  astarResult,
}: {
  gaResult: GeneticResult;
  astarResult: AStarResult;
}) {
  const diff = astarResult.bestValue - gaResult.bestValue;
  const diffPct =
    astarResult.bestValue > 0 ? (diff / astarResult.bestValue) * 100 : 0;
  const gaFaster = gaResult.executionTime < astarResult.executionTime;
  const speedRatio = gaFaster
    ? (astarResult.executionTime / gaResult.executionTime).toFixed(1)
    : (gaResult.executionTime / astarResult.executionTime).toFixed(1);

  return (
    <div className="comparison-card">
      <h3>📊 Comparação dos Métodos</h3>
      <table className="compare-table">
        <thead>
          <tr>
            <th>Métrica</th>
            <th>Algoritmo Genético</th>
            <th>A* (Branch &amp; Bound)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Valor encontrado</td>
            <td>R$ {fmt(gaResult.bestValue)}</td>
            <td>R$ {fmt(astarResult.bestValue)}</td>
          </tr>
          <tr>
            <td>Peso utilizado</td>
            <td>{fmt(gaResult.bestWeight)} kg</td>
            <td>{fmt(astarResult.bestWeight)} kg</td>
          </tr>
          <tr>
            <td>Tempo de execução</td>
            <td>{gaResult.executionTime.toFixed(1)} ms</td>
            <td>{astarResult.executionTime.toFixed(1)} ms</td>
          </tr>
          <tr>
            <td>Itens selecionados</td>
            <td>{gaResult.selectedItems.length}</td>
            <td>{astarResult.selectedItems.length}</td>
          </tr>
          <tr>
            <td>Garante ótimo?</td>
            <td>Não (heurístico)</td>
            <td>{astarResult.optimal ? "Sim ✓" : "Não (limite de nós)"}</td>
          </tr>
        </tbody>
      </table>

      <div className="compare-insights">
        {diff > 0 ? (
          <p>
            🏆 A* encontrou uma solução <strong>{diffPct.toFixed(2)}%</strong>{" "}
            melhor que o AG (R$ {fmt(diff)} a mais).
          </p>
        ) : diff < 0 ? (
          <p>
            🧬 AG encontrou solução melhor que A* por R$ {fmt(-diff)} —
            verifique se A* atingiu o limite de nós.
          </p>
        ) : (
          <p>✅ Ambos os algoritmos encontraram o mesmo valor ótimo!</p>
        )}
        <p>
          {gaFaster
            ? `⚡ AG foi ${speedRatio}× mais rápido que A*.`
            : `⚡ A* foi ${speedRatio}× mais rápido que AG.`}
        </p>
        {astarResult.nodesExplored !== undefined && (
          <p>
            🔍 A* explorou {astarResult.nodesExplored.toLocaleString("pt-BR")}{" "}
            nós.
          </p>
        )}
      </div>
    </div>
  );
}

export default function ResultsPanel({
  items,
  capacity,
  gaResult,
  astarResult,
  gaError,
  astarError,
  gaLoading,
  astarLoading,
}: Props) {
  const anyResult = gaResult || astarResult;
  const anyLoading = gaLoading || astarLoading;

  return (
    <div className="results-panel">
      <h2 className="results-title">Resultados</h2>

      {!anyResult && !anyLoading && !gaError && !astarError && (
        <div className="empty-results">
          <div className="empty-icon">📦</div>
          <p>
            Configure o problema e execute um algoritmo para ver os resultados.
          </p>
        </div>
      )}

      {gaLoading && (
        <div className="loading-card loading-ga">
          <span className="spinner spinner-lg" /> Executando Algoritmo Genético…
        </div>
      )}
      {astarLoading && (
        <div className="loading-card loading-astar">
          <span className="spinner spinner-lg" /> Executando A*…
        </div>
      )}

      {gaError && (
        <div className="error-card">
          <strong>Erro no AG:</strong> {gaError}
        </div>
      )}
      {astarError && (
        <div className="error-card">
          <strong>Erro no A*:</strong> {astarError}
        </div>
      )}

      {gaResult && !gaLoading && (
        <ResultCard
          title="🧬 Algoritmo Genético"
          colorClass="card-ga"
          result={gaResult}
          capacity={capacity}
          items={items}
          extra={
            <div className="result-extra">
              <span className="stat-label">Gerações executadas</span>
              <span>{gaResult.generations}</span>
            </div>
          }
        />
      )}

      {astarResult && !astarLoading && (
        <ResultCard
          title="⭐ A* (Branch & Bound)"
          colorClass="card-astar"
          result={astarResult}
          capacity={capacity}
          items={items}
          extra={
            <div className="result-extra">
              <span className="stat-label">Nós explorados</span>
              <span>{astarResult.nodesExplored.toLocaleString("pt-BR")}</span>
              {astarResult.optimal ? (
                <span className="badge-optimal">✓ ótimo garantido</span>
              ) : (
                <span className="badge-warn">limite de nós atingido</span>
              )}
            </div>
          }
        />
      )}

      {gaResult && astarResult && !gaLoading && !astarLoading && (
        <ComparisonCard gaResult={gaResult} astarResult={astarResult} />
      )}

      {gaResult && !gaLoading && <FitnessChart result={gaResult} />}
    </div>
  );
}
