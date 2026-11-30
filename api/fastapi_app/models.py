from sqlalchemy import Column, Float, Integer, String
from database import Base


class Circuit(Base):
    __tablename__ = "circuits"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    latency_ms = Column(Float, nullable=False)
    packet_loss_pct = Column(Float, nullable=False)
    bandwidth_util_pct = Column(Float, nullable=False)
    status = Column(String(20), nullable=False, default="HEALTHY")
