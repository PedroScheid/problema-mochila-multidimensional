import type { Item, GeneticConfig, GeneticResult, AStarResult } from "./types";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || `Erro HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function runGeneticAlgorithm(
  capacity: number,
  items: Item[],
  config: GeneticConfig,
): Promise<GeneticResult> {
  return post<GeneticResult>("/api/solve/genetic", {
    capacity,
    items,
    geneticConfig: config,
  });
}

export function runAStarAlgorithm(
  capacity: number,
  items: Item[],
): Promise<AStarResult> {
  return post<AStarResult>("/api/solve/astar", { capacity, items });
}
