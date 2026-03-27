import { useState, useCallback } from "react";
import "./App.css";
import type { Item, GeneticConfig, GeneticResult, AStarResult } from "./types";
import { runGeneticAlgorithm, runAStarAlgorithm } from "./api";
import { PRESETS } from "./presets";
import ItemsTable from "./components/ItemsTable";
import GASection from "./components/GASection";
import AStarSection from "./components/AStarSection";
import ResultsPanel from "./components/ResultsPanel";

const DEFAULT_GA_CONFIG: GeneticConfig = {
  populationSize: 50,
  generations: 100,
  mutationRate: 0.02,
  crossoverRate: 0.8,
  elitismCount: 2,
};

let _nextId = 1;
const nextId = () => _nextId++;

export default function App() {
  const [capacity, setCapacity] = useState<number>(50);
  const [items, setItems] = useState<Item[]>([]);
  const [gaConfig, setGaConfig] = useState<GeneticConfig>(DEFAULT_GA_CONFIG);

  const [gaResult, setGaResult] = useState<GeneticResult | null>(null);
  const [astarResult, setAstarResult] = useState<AStarResult | null>(null);
  const [gaLoading, setGaLoading] = useState(false);
  const [astarLoading, setAstarLoading] = useState(false);
  const [gaError, setGaError] = useState<string | null>(null);
  const [astarError, setAstarError] = useState<string | null>(null);

  // -------- item management --------
  const addItem = useCallback(() => {
    const id = nextId();
    setItems((prev) => [
      ...prev,
      { id, name: `Item ${id}`, weight: 1, value: 100 },
    ]);
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const updateItem = useCallback(
    (id: number, field: keyof Item, value: string | number) => {
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
      );
    },
    [],
  );

  const loadPreset = useCallback((key: string) => {
    const preset = PRESETS[key];
    if (!preset) return;
    setCapacity(preset.capacity);
    setItems(preset.items.map((p) => ({ ...p, id: nextId() })));
    setGaResult(null);
    setAstarResult(null);
    setGaError(null);
    setAstarError(null);
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    setGaResult(null);
    setAstarResult(null);
    setGaError(null);
    setAstarError(null);
  }, []);

  // -------- runners --------
  const handleRunGA = useCallback(async () => {
    if (items.length === 0) return;
    setGaLoading(true);
    setGaError(null);
    try {
      const result = await runGeneticAlgorithm(capacity, items, gaConfig);
      setGaResult(result);
    } catch (err) {
      setGaError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setGaLoading(false);
    }
  }, [capacity, items, gaConfig]);

  const handleRunAStar = useCallback(async () => {
    if (items.length === 0) return;
    setAstarLoading(true);
    setAstarError(null);
    try {
      const result = await runAStarAlgorithm(capacity, items);
      setAstarResult(result);
    } catch (err) {
      setAstarError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setAstarLoading(false);
    }
  }, [capacity, items]);

  const handleRunBoth = useCallback(async () => {
    await Promise.all([handleRunGA(), handleRunAStar()]);
  }, [handleRunGA, handleRunAStar]);

  const isRunning = gaLoading || astarLoading;
  const hasItems = items.length > 0;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1>🎒 Problema da Mochila Multidimensional</h1>
            <p>Otimização de carga em logística de e-commerce</p>
          </div>
          <button
            className="btn btn-both"
            onClick={handleRunBoth}
            disabled={!hasItems || isRunning}
          >
            {isRunning ? (
              <>
                <span className="spinner" /> Executando…
              </>
            ) : (
              "⚡ Executar Ambos"
            )}
          </button>
        </div>
      </header>

      {/* ── Main layout ── */}
      <main className="app-main">
        {/* LEFT PANEL */}
        <div className="left-panel">
          {/* Problem setup */}
          <section className="panel">
            <h2>⚙️ Configuração do Problema</h2>

            <div className="capacity-row">
              <label className="config-label">
                Capacidade máxima da mochila
                <span className="config-hint">peso total suportado</span>
              </label>
              <div className="capacity-input-wrap">
                <input
                  type="number"
                  className="config-input capacity-input"
                  min={0.1}
                  step={1}
                  value={capacity}
                  onChange={(e) => setCapacity(parseFloat(e.target.value) || 1)}
                />
                <span className="unit">kg</span>
              </div>
            </div>

            <div className="preset-row">
              <span className="config-label">Carregar preset:</span>
              <div className="preset-btns">
                {Object.entries(PRESETS).map(([key, p]) => (
                  <button
                    key={key}
                    className="btn btn-sm btn-outline"
                    onClick={() => loadPreset(key)}
                  >
                    {p.label}
                  </button>
                ))}
                <button className="btn btn-sm btn-ghost" onClick={clearAll}>
                  🗑 Limpar
                </button>
              </div>
            </div>

            <ItemsTable
              items={items}
              gaSelectedItems={gaResult?.selectedItems ?? []}
              astarSelectedItems={astarResult?.selectedItems ?? []}
              onAdd={addItem}
              onRemove={removeItem}
              onUpdate={updateItem}
            />
          </section>

          {/* GA config + run */}
          <GASection
            config={gaConfig}
            onChange={setGaConfig}
            onRun={handleRunGA}
            loading={gaLoading}
            disabled={!hasItems}
          />

          {/* A* run */}
          <AStarSection
            onRun={handleRunAStar}
            loading={astarLoading}
            disabled={!hasItems}
            itemCount={items.length}
          />
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">
          <ResultsPanel
            items={items}
            capacity={capacity}
            gaResult={gaResult}
            astarResult={astarResult}
            gaError={gaError}
            astarError={astarError}
            gaLoading={gaLoading}
            astarLoading={astarLoading}
          />
        </div>
      </main>
    </div>
  );
}
