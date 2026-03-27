"""
Algoritmo Genético para o Problema da Mochila 0/1.

Representação:   Vetor binário de tamanho n.  1 = item na mochila, 0 = fora.
Seleção:         Torneio (k=3).
Crossover:       Dois pontos.
Mutação:         Bit-flip com probabilidade mutation_rate por gene.
Elitismo:        Os melhores elitism_count indivíduos passam diretamente.
Reparo:          Indivíduos inviáveis têm itens removidos (piores primeiro).
"""

import random
import time
from typing import List, Dict, Any, Tuple


def genetic_algorithm(
    weights: List[float],
    values: List[float],
    capacity: float,
    population_size: int = 50,
    generations: int = 100,
    mutation_rate: float = 0.02,
    crossover_rate: float = 0.8,
    elitism_count: int = 2,
) -> Dict[str, Any]:
    n = len(weights)
    if n == 0:
        return {
            "bestValue": 0.0,
            "bestWeight": 0.0,
            "selectedItems": [],
            "chromosome": [],
            "executionTime": 0.0,
            "fitnessHistory": [],
            "avgFitnessHistory": [],
            "generations": 0,
        }

    elitism_count = min(elitism_count, population_size)

    # ------------------------------------------------------------------
    # Funções internas
    # ------------------------------------------------------------------
    def fitness(individual: List[int]) -> float:
        total_w = sum(individual[i] * weights[i] for i in range(n))
        total_v = sum(individual[i] * values[i] for i in range(n))
        if total_w > capacity:
            excess_ratio = (total_w - capacity) / capacity
            return total_v * max(0.0, 1.0 - excess_ratio * 5.0)
        return total_v

    def create_individual() -> List[int]:
        """Inicialização gulosa aleatória para garantir viabilidade."""
        ind = [0] * n
        indices = list(range(n))
        random.shuffle(indices)
        curr_w = 0.0
        for i in indices:
            if curr_w + weights[i] <= capacity:
                ind[i] = 1
                curr_w += weights[i]
        return ind

    def tournament_selection(
        population: List[List[int]], fitnesses: List[float], k: int = 3
    ) -> List[int]:
        candidates = random.sample(range(len(population)), min(k, len(population)))
        winner = max(candidates, key=lambda x: fitnesses[x])
        return population[winner][:]

    def two_point_crossover(
        p1: List[int], p2: List[int]
    ) -> Tuple[List[int], List[int]]:
        if random.random() > crossover_rate or n < 3:
            return p1[:], p2[:]
        a, b = sorted(random.sample(range(1, n), 2))
        c1 = p1[:a] + p2[a:b] + p1[b:]
        c2 = p2[:a] + p1[a:b] + p2[b:]
        return c1, c2

    def mutate(individual: List[int]) -> List[int]:
        result = individual[:]
        for i in range(n):
            if random.random() < mutation_rate:
                result[i] ^= 1
        return result

    def repair(individual: List[int]) -> List[int]:
        """Remove itens de menor eficiência até atingir viabilidade."""
        result = individual[:]
        total_w = sum(result[i] * weights[i] for i in range(n))
        if total_w <= capacity:
            return result
        # Ordena incluídos pela razão valor/peso crescente (remove piores primeiro)
        included = sorted(
            [i for i in range(n) if result[i]],
            key=lambda i: values[i] / weights[i] if weights[i] > 0 else float("inf"),
        )
        for idx in included:
            if total_w <= capacity:
                break
            result[idx] = 0
            total_w -= weights[idx]
        return result

    # ------------------------------------------------------------------
    # Inicialização
    # ------------------------------------------------------------------
    population = [create_individual() for _ in range(population_size)]

    best_fitness_history: List[float] = []
    avg_fitness_history: List[float] = []
    best_individual: List[int] = []
    best_fitness_overall = -1.0

    start = time.perf_counter()

    # ------------------------------------------------------------------
    # Loop de gerações
    # ------------------------------------------------------------------
    for _gen in range(generations):
        fitnesses = [fitness(ind) for ind in population]

        gen_best = max(fitnesses)
        gen_avg = sum(fitnesses) / len(fitnesses)
        best_fitness_history.append(round(gen_best, 2))
        avg_fitness_history.append(round(gen_avg, 2))

        best_idx = fitnesses.index(gen_best)
        if gen_best > best_fitness_overall:
            best_fitness_overall = gen_best
            best_individual = population[best_idx][:]

        # Elitismo: melhores passam diretamente
        sorted_idx = sorted(
            range(len(population)), key=lambda x: fitnesses[x], reverse=True
        )
        new_pop = [population[i][:] for i in sorted_idx[:elitism_count]]

        # Gerar nova população via seleção, crossover e mutação
        while len(new_pop) < population_size:
            p1 = tournament_selection(population, fitnesses)
            p2 = tournament_selection(population, fitnesses)
            c1, c2 = two_point_crossover(p1, p2)
            c1 = repair(mutate(c1))
            c2 = repair(mutate(c2))
            new_pop.append(c1)
            if len(new_pop) < population_size:
                new_pop.append(c2)

        population = new_pop

    exec_time = (time.perf_counter() - start) * 1000.0  # ms

    if not best_individual:
        best_individual = repair(population[0])

    best_individual = repair(best_individual)
    total_w = sum(best_individual[i] * weights[i] for i in range(n))
    total_v = sum(best_individual[i] * values[i] for i in range(n))
    selected = [i for i in range(n) if best_individual[i]]

    return {
        "bestValue": round(total_v, 2),
        "bestWeight": round(total_w, 2),
        "selectedItems": selected,
        "chromosome": best_individual,
        "executionTime": round(exec_time, 2),
        "fitnessHistory": best_fitness_history,
        "avgFitnessHistory": avg_fitness_history,
        "generations": generations,
    }
