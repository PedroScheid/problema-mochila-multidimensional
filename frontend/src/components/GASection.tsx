import type { GeneticConfig } from "../types";

interface Props {
  config: GeneticConfig;
  onChange: (config: GeneticConfig) => void;
  onRun: () => void;
  loading: boolean;
  disabled: boolean;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="config-field">
      <label className="config-label">
        {label}
        <span className="config-hint">{hint}</span>
      </label>
      {children}
    </div>
  );
}

export default function GASection({
  config,
  onChange,
  onRun,
  loading,
  disabled,
}: Props) {
  function set<K extends keyof GeneticConfig>(key: K, raw: string) {
    const n = parseFloat(raw);
    if (!isNaN(n)) onChange({ ...config, [key]: n });
  }

  return (
    <section className="panel algo-panel">
      <div className="algo-header ga-header">
        <span className="algo-icon">🧬</span>
        <div>
          <h2>Algoritmo Genético</h2>
          <p className="algo-desc">
            Evolução de população com seleção, crossover e mutação
          </p>
        </div>
      </div>

      <div className="config-grid">
        <Field label="Tamanho da população" hint="Nº de soluções por geração">
          <input
            type="number"
            className="config-input"
            min={5}
            max={500}
            value={config.populationSize}
            onChange={(e) => set("populationSize", e.target.value)}
          />
        </Field>

        <Field label="Nº de gerações" hint="Iterações totais do algoritmo">
          <input
            type="number"
            className="config-input"
            min={10}
            max={2000}
            value={config.generations}
            onChange={(e) => set("generations", e.target.value)}
          />
        </Field>

        <Field label="Taxa de mutação" hint="Prob. de flip por gene (0 – 1)">
          <input
            type="number"
            className="config-input"
            min={0}
            max={1}
            step={0.01}
            value={config.mutationRate}
            onChange={(e) => set("mutationRate", e.target.value)}
          />
        </Field>

        <Field label="Taxa de crossover" hint="Prob. de recombinação (0 – 1)">
          <input
            type="number"
            className="config-input"
            min={0}
            max={1}
            step={0.05}
            value={config.crossoverRate}
            onChange={(e) => set("crossoverRate", e.target.value)}
          />
        </Field>

        <Field label="Elitismo" hint="Melhores indivíduos preservados">
          <input
            type="number"
            className="config-input"
            min={0}
            max={20}
            value={config.elitismCount}
            onChange={(e) => set("elitismCount", e.target.value)}
          />
        </Field>
      </div>

      <button
        className="btn btn-ga btn-run"
        onClick={onRun}
        disabled={disabled || loading}
      >
        {loading ? (
          <>
            <span className="spinner" /> Executando…
          </>
        ) : (
          "▶ Executar Algoritmo Genético"
        )}
      </button>
    </section>
  );
}
