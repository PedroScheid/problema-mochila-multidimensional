export interface Item {
  id: number;
  name: string;
  weight: number;
  value: number;
}

export interface GeneticConfig {
  populationSize: number;
  generations: number;
  mutationRate: number;
  crossoverRate: number;
  elitismCount: number;
}

export interface GeneticResult {
  bestValue: number;
  bestWeight: number;
  selectedItems: number[];
  chromosome: number[];
  executionTime: number;
  fitnessHistory: number[];
  avgFitnessHistory: number[];
  generations: number;
}

export interface AStarResult {
  bestValue: number;
  bestWeight: number;
  selectedItems: number[];
  executionTime: number;
  nodesExplored: number;
  optimal: boolean;
}

export type AlgorithmError = string | null;
