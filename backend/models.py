from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class ChillerStatus(str, Enum):
    RUNNING = "running"
    STOPPED = "stopped"
    FAULT = "fault"

class AlertLevel(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"

class AlertType(str, Enum):
    LOW_DELTA_T = "low_delta_t"
    LOW_LOADING = "low_loading"
    HIGH_APPROACH = "high_approach"
    EFFICIENCY_PENALTY = "efficiency_penalty"
    SAVINGS_SHORTFALL = "savings_shortfall"
    PEAK_TARIFF = "peak_tariff"

class ChillerData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    name: str
    status: ChillerStatus
    load_rt: float
    capacity_rt: float
    loading_percent: float
    kw: float
    kw_tr: float
    cop: float
    chws: float  # Chilled water supply
    chwr: float  # Chilled water return
    cws: float   # Condenser water supply
    cwr: float   # Condenser water return
    evap_approach: float
    cond_approach: float
    running_hours: float

class PumpData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    name: str
    kw: float
    flow: float
    head: float
    status: str

class CoolingTowerData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    name: str
    kw: float
    wbt: float  # Wet bulb temperature
    status: str

class PlantKPIs(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    timestamp: datetime
    total_rt: float
    plant_kw: float
    plant_kw_tr: float
    plant_cop: float
    chw_delta_t: float
    cw_delta_t: float
    ambient_temp: float
    chillers: List[ChillerData]
    pumps: List[PumpData]
    cooling_towers: List[CoolingTowerData]

class BaselineData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    timestamp: datetime
    baseline_kwh: float
    actual_kwh: float
    savings_kwh: float
    savings_percent: float
    cost_savings: float
    co2_savings: float

class FinancialMetrics(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    total_investment: float
    annual_savings: float
    simple_payback: float
    npv: float
    irr: float
    cumulative_savings: float

class OptimizationRecommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    recommended_sequence: List[Dict[str, Any]]
    current_sequence: List[Dict[str, Any]]
    expected_kw_tr: float
    current_kw_tr: float
    energy_penalty_percent: float
    cost_penalty: float
    co2_penalty: float
    recommendation: str

class Alert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    timestamp: datetime
    type: AlertType
    level: AlertLevel
    message: str
    value: float
    threshold: float
    equipment: Optional[str] = None

class UploadResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    filename: str
    upload_time: datetime
    sheets_detected: List[str]
    records_count: int
    status: str

class ThresholdSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    min_delta_t: float = 5.0
    min_loading_percent: float = 30.0
    max_approach_temp: float = 2.0
    max_kw_tr: float = 1.5
    tariff: float = 0.10  # $/kWh
    emission_factor: float = 0.82  # kg CO2/kWh (India default)
