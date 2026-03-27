from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import List, Optional

from algorithms.genetic import genetic_algorithm
from algorithms.astar import astar_knapsack

app = FastAPI(title="Knapsack Problem Solver", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Item(BaseModel):
    id: int
    name: str
    weight: float
    value: float

    @field_validator("weight", "value")
    @classmethod
    def must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Peso e valor devem ser maiores que zero.")
        return v


class GeneticConfig(BaseModel):
    populationSize: int = 50
    generations: int = 100
    mutationRate: float = 0.02
    crossoverRate: float = 0.8
    elitismCount: int = 2


class SolveRequest(BaseModel):
    capacity: float
    items: List[Item]
    geneticConfig: Optional[GeneticConfig] = None

    @field_validator("capacity")
    @classmethod
    def capacity_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Capacidade deve ser maior que zero.")
        return v


@app.get("/")
def health():
    return {"status": "ok", "message": "Knapsack Solver API está rodando."}


@app.post("/api/solve/genetic")
def solve_genetic(req: SolveRequest):
    if not req.items:
        raise HTTPException(status_code=422, detail="Lista de itens está vazia.")
    config = req.geneticConfig or GeneticConfig()
    weights = [item.weight for item in req.items]
    values = [item.value for item in req.items]

    result = genetic_algorithm(
        weights=weights,
        values=values,
        capacity=req.capacity,
        population_size=config.populationSize,
        generations=config.generations,
        mutation_rate=config.mutationRate,
        crossover_rate=config.crossoverRate,
        elitism_count=config.elitismCount,
    )
    return result


@app.post("/api/solve/astar")
def solve_astar(req: SolveRequest):
    if not req.items:
        raise HTTPException(status_code=422, detail="Lista de itens está vazia.")
    weights = [item.weight for item in req.items]
    values = [item.value for item in req.items]

    result = astar_knapsack(
        weights=weights,
        values=values,
        capacity=req.capacity,
    )
    return result
