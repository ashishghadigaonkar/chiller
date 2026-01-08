from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Dict, Any
import uuid
from datetime import datetime, timezone
import random

from models import (
    ChillerData, PumpData, CoolingTowerData, PlantKPIs,
    BaselineData, FinancialMetrics, OptimizationRecommendation,
    Alert, UploadResponse, ThresholdSettings, ChillerStatus, AlertLevel, AlertType
)
from calculations import HVACCalculations, OptimizationEngine, BaselineModel, FinancialCalculator
from excel_parser import ExcelParser

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Chiller Plant Optimization API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize parsers and calculators
excel_parser = ExcelParser()
hvac_calc = HVACCalculations()
opt_engine = OptimizationEngine()
baseline_model = BaselineModel()
fin_calc = FinancialCalculator()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global threshold settings (in production, store in DB per user)
threshold_settings = ThresholdSettings()

# ====================
# FILE UPLOAD ENDPOINTS
# ====================

@api_router.post("/upload", response_model=UploadResponse)
async def upload_plant_data(file: UploadFile = File(...)):
    """Upload and parse Excel/CSV file"""
    try:
        # Read file content
        content = await file.read()
        
        # Parse file
        parsed_data = excel_parser.parse_excel(content, file.filename)
        
        if parsed_data.get('status') == 'failed':
            raise HTTPException(status_code=400, detail=parsed_data.get('error'))
        
        # Store in MongoDB
        upload_id = str(uuid.uuid4())
        doc = {
            'id': upload_id,
            'filename': file.filename,
            'upload_time': datetime.now(timezone.utc).isoformat(),
            'parsed_data': parsed_data,
            'status': 'processed'
        }
        
        await db.uploads.insert_one(doc)
        
        # Extract and store plant data
        plant_data = excel_parser.extract_plant_data(parsed_data)
        plant_data['upload_id'] = upload_id
        await db.plant_data.insert_one(plant_data)
        
        return UploadResponse(
            id=upload_id,
            filename=file.filename,
            upload_time=datetime.now(timezone.utc),
            sheets_detected=list(parsed_data.get('sheets', {}).keys()),
            records_count=parsed_data.get('summary', {}).get('total_records', 0),
            status='success'
        )
    
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/uploads")
async def get_uploads():
    """Get list of all uploads"""
    uploads = await db.uploads.find({}, {"_id": 0, "parsed_data": 0}).to_list(100)
    return uploads

# ====================
# KPI ENDPOINTS
# ====================

@api_router.get("/kpis/current")
async def get_current_kpis():
    """Get current plant KPIs (mock data for now)"""
    # In production, this would aggregate real-time data from SCADA/BMS
    # For demo, generate realistic mock data
    
    chillers = [
        ChillerData(
            name="CH-1",
            status=ChillerStatus.RUNNING,
            load_rt=450,
            capacity_rt=600,
            loading_percent=75.0,
            kw=382.5,
            kw_tr=0.85,
            cop=4.14,
            chws=6.5,
            chwr=12.5,
            cws=32.0,
            cwr=37.0,
            evap_approach=1.5,
            cond_approach=2.0,
            running_hours=1250.5
        ),
        ChillerData(
            name="CH-2",
            status=ChillerStatus.RUNNING,
            load_rt=300,
            capacity_rt=500,
            loading_percent=60.0,
            kw=360.0,
            kw_tr=1.20,
            cop=2.93,
            chws=7.0,
            chwr=13.0,
            cws=32.5,
            cwr=37.5,
            evap_approach=2.0,
            cond_approach=2.5,
            running_hours=980.0
        ),
        ChillerData(
            name="CH-3",
            status=ChillerStatus.STOPPED,
            load_rt=0,
            capacity_rt=600,
            loading_percent=0,
            kw=0,
            kw_tr=0,
            cop=0,
            chws=0,
            chwr=0,
            cws=0,
            cwr=0,
            evap_approach=0,
            cond_approach=0,
            running_hours=756.0
        )
    ]
    
    pumps = [
        PumpData(name="Primary Pump 1", kw=45.0, flow=1200, head=25, status="running"),
        PumpData(name="Primary Pump 2", kw=45.0, flow=1200, head=25, status="running"),
        PumpData(name="Condenser Pump 1", kw=55.0, flow=1500, head=30, status="running")
    ]
    
    towers = [
        CoolingTowerData(name="CT-1", kw=30.0, wbt=28.0, status="running"),
        CoolingTowerData(name="CT-2", kw=30.0, wbt=28.0, status="running")
    ]
    
    total_rt = sum(c.load_rt for c in chillers)
    plant_kw = sum(c.kw for c in chillers) + sum(p.kw for p in pumps) + sum(t.kw for t in towers)
    plant_kw_tr = plant_kw / total_rt if total_rt > 0 else 0
    
    kpis = PlantKPIs(
        timestamp=datetime.now(timezone.utc),
        total_rt=total_rt,
        plant_kw=plant_kw,
        plant_kw_tr=round(plant_kw_tr, 3),
        plant_cop=round(hvac_calc.calculate_cop(plant_kw_tr), 2),
        chw_delta_t=6.0,
        cw_delta_t=5.0,
        ambient_temp=32.0,
        chillers=chillers,
        pumps=pumps,
        cooling_towers=towers
    )
    
    return kpis.model_dump()

@api_router.get("/kpis/history")
async def get_kpi_history(hours: int = 24):
    """Get historical KPI data"""
    # Generate mock time-series data
    history = []
    
    for i in range(hours):
        hour_offset = hours - i
        base_load = 700 + random.randint(-100, 100)
        base_kw = base_load * (0.85 + random.random() * 0.2)
        
        timestamp = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
        timestamp = timestamp.replace(hour=timestamp.hour - hour_offset)
        
        history.append({
            'timestamp': timestamp.isoformat(),
            'total_rt': base_load,
            'plant_kw': round(base_kw, 2),
            'plant_kw_tr': round(base_kw / base_load, 3),
            'plant_cop': round(3.516 / (base_kw / base_load), 2)
        })
    
    return history

# ====================
# OPTIMIZATION ENDPOINTS
# ====================

@api_router.get("/optimization/recommend")
async def get_optimization_recommendation():
    """Get chiller sequencing recommendation"""
    # Get current plant data
    current_kpis = await get_current_kpis()
    
    chillers_data = [
        {
            'name': c['name'],
            'capacity_rt': c['capacity_rt'],
            'kw_tr': c['kw_tr'],
            'status': c['status']
        }
        for c in current_kpis['chillers']
    ]
    
    demand_rt = current_kpis['total_rt']
    
    # Get optimal sequence
    optimal = opt_engine.optimize_sequence(chillers_data, demand_rt)
    
    # Current sequence
    current_sequence = [
        {
            'name': c['name'],
            'allocated_rt': c['load_rt'],
            'loading_percent': c['loading_percent'],
            'kw': c['kw'],
            'kw_tr': c['kw_tr']
        }
        for c in current_kpis['chillers']
        if c['status'] == 'running'
    ]
    
    current_kw_tr = current_kpis['plant_kw_tr']
    optimal_kw_tr = optimal['expected_kw_tr']
    
    # Calculate penalty
    penalty = opt_engine.calculate_penalty(
        current_kw_tr,
        optimal_kw_tr,
        current_kpis['plant_kw'],
        threshold_settings.tariff
    )
    
    recommendation_text = ""
    if penalty['energy_penalty_percent'] > 5:
        recommendation_text = f"Consider switching to recommended sequence. Current operation is {penalty['energy_penalty_percent']:.1f}% less efficient."
    else:
        recommendation_text = "Current operation is near optimal."
    
    return OptimizationRecommendation(
        recommended_sequence=optimal['recommended_sequence'],
        current_sequence=current_sequence,
        expected_kw_tr=optimal_kw_tr,
        current_kw_tr=current_kw_tr,
        energy_penalty_percent=penalty['energy_penalty_percent'],
        cost_penalty=penalty['cost_penalty'],
        co2_penalty=penalty['co2_penalty'],
        recommendation=recommendation_text
    ).model_dump()

# ====================
# BASELINE & M&V ENDPOINTS
# ====================

@api_router.get("/baseline/comparison")
async def get_baseline_comparison(days: int = 30):
    """Get baseline vs actual comparison"""
    comparison_data = []
    
    for day in range(days):
        day_offset = days - day
        
        # Mock baseline and actual data
        baseline_kwh = 15000 + random.randint(-1000, 1000)
        actual_kwh = baseline_kwh * (0.75 + random.random() * 0.15)  # 10-25% savings
        
        savings = baseline_model.calculate_savings(
            baseline_kwh,
            actual_kwh,
            threshold_settings.tariff
        )
        
        timestamp = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        timestamp = timestamp.replace(day=timestamp.day - day_offset)
        
        comparison_data.append({
            'timestamp': timestamp.isoformat(),
            **savings
        })
    
    # Calculate cumulative savings
    cumulative_savings = 0
    for item in comparison_data:
        cumulative_savings += item['savings_kwh']
        item['cumulative_savings_kwh'] = round(cumulative_savings, 2)
    
    return comparison_data

@api_router.get("/baseline/summary")
async def get_baseline_summary():
    """Get baseline summary statistics"""
    comparison_data = await get_baseline_comparison(30)
    
    total_baseline = sum(d['baseline_kwh'] for d in comparison_data)
    total_actual = sum(d['actual_kwh'] for d in comparison_data)
    total_savings_kwh = sum(d['savings_kwh'] for d in comparison_data)
    total_cost_savings = sum(d['cost_savings'] for d in comparison_data)
    total_co2_savings = sum(d['co2_savings'] for d in comparison_data)
    
    avg_savings_percent = (total_savings_kwh / total_baseline * 100) if total_baseline > 0 else 0
    
    return {
        'period_days': 30,
        'total_baseline_kwh': round(total_baseline, 2),
        'total_actual_kwh': round(total_actual, 2),
        'total_savings_kwh': round(total_savings_kwh, 2),
        'avg_savings_percent': round(avg_savings_percent, 2),
        'total_cost_savings': round(total_cost_savings, 2),
        'total_co2_savings_kg': round(total_co2_savings, 2),
        'total_co2_savings_tons': round(total_co2_savings / 1000, 3)
    }

# ====================
# FINANCIAL ENDPOINTS
# ====================

@api_router.get("/financial/metrics")
async def get_financial_metrics():
    """Get financial analysis metrics"""
    # Mock investment and savings data
    investment = 500000  # $500k investment
    
    baseline_summary = await get_baseline_summary()
    monthly_savings = baseline_summary['total_cost_savings']
    annual_savings = monthly_savings * 12
    
    payback = fin_calc.simple_payback(investment, annual_savings)
    npv = fin_calc.npv(investment, annual_savings, years=10, discount_rate=0.08)
    irr = fin_calc.irr(investment, annual_savings, years=10)
    
    cumulative_savings = annual_savings * 3  # 3 years cumulative
    
    return FinancialMetrics(
        total_investment=investment,
        annual_savings=round(annual_savings, 2),
        simple_payback=round(payback, 2),
        npv=round(npv, 2),
        irr=round(irr, 2),
        cumulative_savings=round(cumulative_savings, 2)
    ).model_dump()

@api_router.get("/financial/cashflow")
async def get_cashflow(years: int = 10):
    """Get cashflow projection"""
    metrics = await get_financial_metrics()
    
    cashflow = []
    cumulative = -metrics['total_investment']
    
    for year in range(years + 1):
        if year == 0:
            cash = -metrics['total_investment']
        else:
            cash = metrics['annual_savings']
        
        cumulative += cash
        
        cashflow.append({
            'year': year,
            'cashflow': round(cash, 2),
            'cumulative': round(cumulative, 2)
        })
    
    return cashflow

# ====================
# ALERTS ENDPOINTS
# ====================

@api_router.get("/alerts/active")
async def get_active_alerts():
    """Get active alerts"""
    current_kpis = await get_current_kpis()
    alerts = []
    
    # Check for low delta T
    if current_kpis['chw_delta_t'] < threshold_settings.min_delta_t:
        alerts.append(Alert(
            id=str(uuid.uuid4()),
            timestamp=datetime.now(timezone.utc),
            type=AlertType.LOW_DELTA_T,
            level=AlertLevel.MEDIUM,
            message=f"Low CHW Delta-T detected: {current_kpis['chw_delta_t']}°F",
            value=current_kpis['chw_delta_t'],
            threshold=threshold_settings.min_delta_t
        ).model_dump())
    
    # Check for low loading
    for chiller in current_kpis['chillers']:
        if chiller['status'] == 'running' and chiller['loading_percent'] < threshold_settings.min_loading_percent:
            alerts.append(Alert(
                id=str(uuid.uuid4()),
                timestamp=datetime.now(timezone.utc),
                type=AlertType.LOW_LOADING,
                level=AlertLevel.MEDIUM,
                message=f"{chiller['name']}: Low loading at {chiller['loading_percent']:.1f}%",
                value=chiller['loading_percent'],
                threshold=threshold_settings.min_loading_percent,
                equipment=chiller['name']
            ).model_dump())
    
    # Check for efficiency penalty
    if current_kpis['plant_kw_tr'] > threshold_settings.max_kw_tr:
        alerts.append(Alert(
            id=str(uuid.uuid4()),
            timestamp=datetime.now(timezone.utc),
            type=AlertType.EFFICIENCY_PENALTY,
            level=AlertLevel.HIGH,
            message=f"Plant efficiency below target: {current_kpis['plant_kw_tr']:.3f} kW/TR",
            value=current_kpis['plant_kw_tr'],
            threshold=threshold_settings.max_kw_tr
        ).model_dump())
    
    return alerts

# ====================
# SETTINGS ENDPOINTS
# ====================

@api_router.get("/settings/thresholds", response_model=ThresholdSettings)
async def get_threshold_settings():
    """Get current threshold settings"""
    return threshold_settings

@api_router.post("/settings/thresholds", response_model=ThresholdSettings)
async def update_threshold_settings(settings: ThresholdSettings):
    """Update threshold settings"""
    global threshold_settings
    threshold_settings = settings
    return threshold_settings

# ====================
# EXPORT ENDPOINTS
# ====================

@api_router.get("/export/kpis")
async def export_kpis_csv():
    """Export KPI data as CSV"""
    history = await get_kpi_history(168)  # 7 days
    
    # Convert to CSV format (return as JSON for now, frontend will convert)
    return {
        'filename': f'kpi_export_{datetime.now().strftime("%Y%m%d")}.csv',
        'data': history
    }

@api_router.get("/export/baseline")
async def export_baseline_csv():
    """Export baseline comparison as CSV"""
    comparison = await get_baseline_comparison(30)
    
    return {
        'filename': f'baseline_export_{datetime.now().strftime("%Y%m%d")}.csv',
        'data': comparison
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
