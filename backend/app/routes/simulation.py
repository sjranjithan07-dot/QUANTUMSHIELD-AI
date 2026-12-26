"""Simulation API routes — run BB84 experiments and browse history."""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from app.services import simulation_service

router = APIRouter(prefix="/api", tags=["simulation"])


class SimulateRequest(BaseModel):
    mode: str = Field(..., pattern="^(normal|intercepted)$")
    num_bits: int = Field(200, ge=10, le=2000)
    seed: int = 42
    shots: int = Field(1, ge=1, le=200)
    eve_probability: float = Field(1.0, ge=0.0, le=1.0)
    noise_probability: float = Field(0.0, ge=0.0, le=0.5)


@router.post("/simulate")
def simulate(req: SimulateRequest):
    try:
        return simulation_service.run_experiment(
            mode=req.mode,
            num_bits=req.num_bits,
            seed=req.seed,
            shots=req.shots,
            eve_probability=req.eve_probability,
            noise_probability=req.noise_probability,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/experiments")
def experiments(limit: int = Query(100, ge=1, le=500)):
    return {"experiments": simulation_service.list_experiments(limit)}


@router.get("/experiments/{exp_id}")
def experiment(exp_id: int):
    exp = simulation_service.get_experiment(exp_id)
    if exp is None:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return exp


@router.delete("/experiments/{exp_id}")
def delete_experiment(exp_id: int):
    if not simulation_service.delete_experiment(exp_id):
        raise HTTPException(status_code=404, detail="Experiment not found")
    return {"deleted": exp_id}
