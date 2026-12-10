from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class WeatherAssessment(BaseModel):
    summary: str
    risk_level: str
    source: str
    verified: bool
    data: Dict[str, Any] = Field(default_factory=dict)


class AffectedAreaAssessment(BaseModel):
    area: str
    priority_score: int = Field(ge=0, le=100)
    severity: str
    affected_population: int = Field(ge=0)


class ReliefWorkflowState(BaseModel):
    disaster_id: str = 'DS-001'
    mode: str = 'demo'
    weather: Optional[WeatherAssessment] = None
    affected_areas: List[AffectedAreaAssessment] = Field(default_factory=list)
    inventory: Dict[str, Any] = Field(default_factory=dict)
    vehicles: List[Dict[str, Any]] = Field(default_factory=list)
    proposed_orders: List[Dict[str, Any]] = Field(default_factory=list)
    approval_status: str = 'required'
    execution_status: str = 'awaiting_approval'
    logs: List[Dict[str, Any]] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)
