from pydantic import BaseModel, ConfigDict, Field


class CircuitBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, examples=["mumbai-core-01"])
    latency_ms: float = Field(..., ge=0, examples=[18.5])
    packet_loss_pct: float = Field(..., ge=0, le=100, examples=[0.2])
    bandwidth_util_pct: float = Field(..., ge=0, le=100, examples=[45.0])
    status: str = Field(default="HEALTHY", max_length=20, examples=["HEALTHY"])


class CircuitCreate(CircuitBase):
    pass


class CircuitUpdate(CircuitBase):
    pass


class CircuitOut(CircuitBase):
    id: int
    model_config = ConfigDict(from_attributes=True)
