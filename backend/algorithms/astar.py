"""
Busca A* (Branch and Bound Best-First) para o Problema da Mochila 0/1.

Cada nó da árvore de busca representa uma decisão sobre o item de índice `level`:
  - Ramo esquerdo: incluir o item.
  - Ramo direito:  excluir o item.

Função heurística:
  f(n) = g(n) + h(n)
  g(n) = valor acumulado dos itens já decididos (incluídos).
  h(n) = limite superior do valor extra obtível com a capacidade restante,
         calculado via relaxação fracionária da mochila (greedy contínuo).

Poda: ramos cujo f(n) ≤ melhor solução encontrada são descartados.
Os itens são ordenados por razão valor/peso para maximizar a eficácia da heurística.
"""

import heapq
import time
from itertools import count
from typing import List, Dict, Any


def astar_knapsack(
    weights: List[float],
    values: List[float],
    capacity: float,
    max_nodes: int = 1_000_000,
) -> Dict[str, Any]:
    n = len(weights)
    if n == 0:
        return {
            "bestValue": 0.0,
            "bestWeight": 0.0,
            "selectedItems": [],
            "executionTime": 0.0,
            "nodesExplored": 0,
            "optimal": True,
        }

    # Ordena itens por valor/peso decrescente para heurística mais apertada
    safe_w = [max(w, 1e-9) for w in weights]
    order = sorted(range(n), key=lambda i: values[i] / safe_w[i], reverse=True)
    sw = [weights[order[i]] for i in range(n)]  # pesos ordenados
    sv = [values[order[i]] for i in range(n)]   # valores ordenados

    def upper_bound(level: int, curr_w: float, curr_v: float) -> float:
        """Limite superior via relaxação fracionária da mochila."""
        if curr_w > capacity:
            return -1.0
        bound = curr_v
        rem = capacity - curr_w
        for i in range(level, n):
            if sw[i] <= rem:
                rem -= sw[i]
                bound += sv[i]
            else:
                if sw[i] > 0:
                    bound += sv[i] * (rem / sw[i])
                break
        return bound

    # Contador único como desempate para evitar comparação de tuplas complexas
    uid = count()
    initial_bound = upper_bound(0, 0.0, 0.0)

    # heap: (-f, id, level, weight, value, included_tuple)
    heap: list = [(-initial_bound, next(uid), 0, 0.0, 0.0, ())]

    best_value = 0.0
    best_included: tuple = ()
    nodes_explored = 0

    start = time.perf_counter()

    while heap and nodes_explored < max_nodes:
        neg_f, _, level, w, v, included = heapq.heappop(heap)
        f = -neg_f
        nodes_explored += 1

        # Poda por limite superior
        if f <= best_value:
            continue

        # Folha: todos os itens foram decididos
        if level == n:
            if v > best_value:
                best_value = v
                best_included = included
            continue

        orig_idx = order[level]

        # Ramo 1: Incluir item 'level'
        new_w = w + sw[level]
        new_v = v + sv[level]
        if new_w <= capacity:
            if new_v > best_value:
                best_value = new_v
                best_included = included + (orig_idx,)
            f_inc = upper_bound(level + 1, new_w, new_v)
            if f_inc > best_value:
                heapq.heappush(
                    heap,
                    (-f_inc, next(uid), level + 1, new_w, new_v, included + (orig_idx,)),
                )

        # Ramo 2: Excluir item 'level'
        f_exc = upper_bound(level + 1, w, v)
        if f_exc > best_value:
            heapq.heappush(
                heap,
                (-f_exc, next(uid), level + 1, w, v, included),
            )

    exec_time = (time.perf_counter() - start) * 1000.0  # ms
    best_items = sorted(best_included)
    total_w = sum(weights[i] for i in best_items)

    return {
        "bestValue": round(best_value, 2),
        "bestWeight": round(total_w, 2),
        "selectedItems": best_items,
        "executionTime": round(exec_time, 2),
        "nodesExplored": nodes_explored,
        "optimal": nodes_explored < max_nodes,
    }
