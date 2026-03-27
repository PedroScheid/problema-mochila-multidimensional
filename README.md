# 🎒 Problema da Mochila Multidimensional

Sistema web para resolução do Problema da Mochila 0/1 usando dois métodos:

- **Algoritmo Genético (AG)** — abordagem evolutiva/heurística
- **Busca A\* (Branch & Bound Best-First)** — busca ótima com heurística admissível

## Tecnologias

| Camada   | Tecnologia                           |
| -------- | ------------------------------------ |
| Backend  | Python 3.10+, FastAPI, Uvicorn       |
| Frontend | React 18, TypeScript, Vite, Recharts |

---

## Como executar localmente

### 1. Backend (FastAPI)

Abra um terminal e execute:

```bash
cd backend
venv\Scripts\activate       # Windows
uvicorn main:app --reload --port 8000
```

Ou use o atalho:

```
start-backend.bat
```

O servidor estará em: **http://localhost:8000**  
Documentação automática: **http://localhost:8000/docs**

---

### 2. Frontend (React + Vite)

Abra **outro terminal** e execute:

```bash
cd frontend
npm run dev
```

Ou use o atalho:

```
start-frontend.bat
```

A interface estará em: **http://localhost:5173**

---

## Estrutura do projeto

```
problema-mochila-multidimensional/
├── backend/
│   ├── main.py                  # API FastAPI (rotas /api/solve/genetic e /api/solve/astar)
│   ├── algorithms/
│   │   ├── genetic.py           # Implementação do Algoritmo Genético
│   │   └── astar.py             # Implementação da Busca A* (Branch & Bound)
│   ├── requirements.txt
│   └── venv/
├── frontend/
│   └── src/
│       ├── App.tsx              # Componente principal
│       ├── api.ts               # Chamadas HTTP para o backend
│       ├── types.ts             # Interfaces TypeScript
│       ├── presets.ts           # Cenários pré-definidos de e-commerce
│       └── components/
│           ├── ItemsTable.tsx   # Tabela editável de itens
│           ├── GASection.tsx    # Configuração e execução do AG
│           ├── AStarSection.tsx # Informações e execução do A*
│           ├── ResultsPanel.tsx # Exibição dos resultados e comparação
│           └── FitnessChart.tsx # Gráfico de evolução do fitness (Recharts)
├── start-backend.bat
├── start-frontend.bat
└── README.md
```

---

## Algoritmos implementados

### Algoritmo Genético

| Componente    | Implementação                                              |
| ------------- | ---------------------------------------------------------- |
| Representação | Vetor binário (1 = item na mochila, 0 = fora)              |
| Inicialização | Heurística gulosa aleatória para garantir viabilidade      |
| Seleção       | Torneio (k = 3)                                            |
| Crossover     | Dois pontos                                                |
| Mutação       | Bit-flip com probabilidade `mutationRate` por gene         |
| Elitismo      | Os `elitismCount` melhores preservados intactos            |
| Reparo        | Remove itens de menor eficiência (v/w) até viabilidade     |
| Fitness       | Valor total; reduzido proporcionalmente ao excesso de peso |

**Parâmetros configuráveis:**

- Tamanho da população
- Número de gerações
- Taxa de mutação
- Taxa de crossover
- Elitismo

### Busca A\* (Branch & Bound Best-First)

```
f(n) = g(n) + h(n)
```

- **g(n)**: valor acumulado dos itens já incluídos no ramo atual
- **h(n)**: limite superior via **mochila fracionária** sobre os itens restantes (ordenados por razão v/w)

A busca expande sempre o nó de maior `f(n)` (fila de prioridade / heap máximo). Ramos com `f(n) ≤ melhor solução` são podados. A solução encontrada é **ótima** quando o algoritmo conclui sem atingir o limite de nós.

---

## Interface

- **Configuração do problema**: capacidade da mochila, adicionar/remover/editar itens
- **Presets de e-commerce**: 3 cenários prontos (Pequeno 10 itens, Médio 20, Grande 40)
- **Configuração do AG**: todos os hiperparâmetros ajustáveis
- **Execução individual ou simultânea** ("⚡ Executar Ambos")
- **Resultados**: valor, peso, itens selecionados (destacados na tabela), tempo de execução
- **Gráfico**: evolução do melhor fitness e fitness médio por geração (somente AG)
- **Comparação**: tabela comparativa dos dois métodos lado a lado com insights automáticos
