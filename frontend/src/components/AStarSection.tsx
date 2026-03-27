interface Props {
  onRun: () => void;
  loading: boolean;
  disabled: boolean;
  itemCount: number;
}

export default function AStarSection({
  onRun,
  loading,
  disabled,
  itemCount,
}: Props) {
  const tooMany = itemCount > 35;

  return (
    <section className="panel algo-panel">
      <div className="algo-header astar-header">
        <span className="algo-icon">⭐</span>
        <div>
          <h2>Busca A* (Branch {"&"} Bound)</h2>
          <p className="algo-desc">
            Busca ótima guiada por heurística admissível
          </p>
        </div>
      </div>

      <div className="astar-info">
        <div className="formula-box">
          <p className="formula">f(n) = g(n) + h(n)</p>
          <ul className="formula-list">
            <li>
              <strong>g(n)</strong> — valor acumulado dos itens já incluídos
            </li>
            <li>
              <strong>h(n)</strong> — estimativa via mochila fracionária dos
              itens restantes (limite superior admissível)
            </li>
          </ul>
        </div>

        <div className="astar-details">
          <p>
            Os itens são ordenados por razão <em>valor/peso</em> para maximizar
            a eficiência da poda. Ramos com f(n) ≤ melhor solução atual são
            descartados. Garante <strong>solução ótima</strong> quando
            concluído.
          </p>
        </div>

        {tooMany && (
          <div className="warn-box">
            ⚠️ Com {itemCount} itens o A* pode demorar. Considere usar o preset
            Pequeno ou Médio para obter resultado mais rápido.
          </div>
        )}
      </div>

      <button
        className="btn btn-astar btn-run"
        onClick={onRun}
        disabled={disabled || loading}
      >
        {loading ? (
          <>
            <span className="spinner" /> Executando…
          </>
        ) : (
          "▶ Executar A*"
        )}
      </button>
    </section>
  );
}
