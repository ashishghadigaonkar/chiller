import numpy as np
from typing import List, Dict, Any, Tuple
from datetime import datetime

class HVACCalculations:
    """HVAC engineering calculations for chiller plant analysis"""
    
    @staticmethod
    def calculate_tonnage(flow: float, delta_t: float) -> float:
        """Calculate cooling capacity in RT (Refrigeration Tons)
        RT = Flow × ΔT × 500 / 12000
        """
        if flow <= 0 or delta_t <= 0:
            return 0.0
        return (flow * delta_t * 500) / 12000
    
    @staticmethod
    def calculate_kw_tr(plant_kw: float, total_rt: float) -> float:
        """Calculate plant efficiency in kW/TR"""
        if total_rt <= 0:
            return 0.0
        return plant_kw / total_rt
    
    @staticmethod
    def calculate_cop(kw_tr: float) -> float:
        """Calculate Coefficient of Performance
        COP = 3.516 / (kW/TR)
        """
        if kw_tr <= 0:
            return 0.0
        return 3.516 / kw_tr
    
    @staticmethod
    def calculate_approach(supply_temp: float, reference_temp: float) -> float:
        """Calculate approach temperature"""
        return abs(supply_temp - reference_temp)
    
    @staticmethod
    def calculate_loading_percent(current_rt: float, capacity_rt: float) -> float:
        """Calculate chiller loading percentage"""
        if capacity_rt <= 0:
            return 0.0
        return (current_rt / capacity_rt) * 100
    
    @staticmethod
    def calculate_chiller_kw_tr(chiller_kw: float, chiller_rt: float) -> float:
        """Calculate individual chiller efficiency"""
        if chiller_rt <= 0:
            return 0.0
        return chiller_kw / chiller_rt

class OptimizationEngine:
    """Chiller sequencing optimization engine"""
    
    @staticmethod
    def optimize_sequence(chillers: List[Dict[str, Any]], demand_rt: float) -> Dict[str, Any]:
        """Determine optimal chiller sequence for given cooling demand
        
        Args:
            chillers: List of chiller data with capacity_rt, kw_tr, status
            demand_rt: Required cooling load in RT
            
        Returns:
            Optimization result with recommended sequence
        """
        # Filter available chillers and sort by efficiency (kW/TR ascending)
        available = [c for c in chillers if c.get('status') != 'fault']
        sorted_chillers = sorted(available, key=lambda x: x.get('kw_tr', 999))
        
        recommended = []
        remaining_demand = demand_rt
        total_kw = 0
        
        # Greedy algorithm: fill demand with most efficient chillers
        for chiller in sorted_chillers:
            if remaining_demand <= 0:
                break
            
            capacity = chiller.get('capacity_rt', 0)
            # Apply minimum loading constraint (30%)
            min_load = capacity * 0.3
            
            if remaining_demand >= min_load:
                allocated_rt = min(remaining_demand, capacity)
                loading_pct = (allocated_rt / capacity) * 100
                chiller_kw = allocated_rt * chiller.get('kw_tr', 0)
                
                recommended.append({
                    'name': chiller.get('name'),
                    'allocated_rt': round(allocated_rt, 2),
                    'loading_percent': round(loading_pct, 2),
                    'kw': round(chiller_kw, 2),
                    'kw_tr': chiller.get('kw_tr', 0)
                })
                
                total_kw += chiller_kw
                remaining_demand -= allocated_rt
        
        # Calculate blended efficiency
        total_allocated_rt = sum(c['allocated_rt'] for c in recommended)
        expected_kw_tr = total_kw / total_allocated_rt if total_allocated_rt > 0 else 0
        
        return {
            'recommended_sequence': recommended,
            'total_rt': round(total_allocated_rt, 2),
            'total_kw': round(total_kw, 2),
            'expected_kw_tr': round(expected_kw_tr, 3)
        }
    
    @staticmethod
    def calculate_penalty(current_kw_tr: float, optimal_kw_tr: float, 
                         actual_kwh: float, tariff: float = 0.10) -> Dict[str, Any]:
        """Calculate energy and cost penalty for non-optimal operation"""
        if optimal_kw_tr <= 0:
            return {'energy_penalty_percent': 0, 'cost_penalty': 0, 'co2_penalty': 0}
        
        penalty_percent = ((current_kw_tr - optimal_kw_tr) / optimal_kw_tr) * 100
        penalty_kwh = actual_kwh * (penalty_percent / 100)
        cost_penalty = penalty_kwh * tariff
        co2_penalty = penalty_kwh * 0.82  # kg CO2
        
        return {
            'energy_penalty_percent': round(penalty_percent, 2),
            'penalty_kwh': round(penalty_kwh, 2),
            'cost_penalty': round(cost_penalty, 2),
            'co2_penalty': round(co2_penalty, 2)
        }

class BaselineModel:
    """ESCO M&V baseline calculation"""
    
    @staticmethod
    def calculate_savings(baseline_kwh: float, actual_kwh: float, 
                         tariff: float = 0.10) -> Dict[str, float]:
        """Calculate energy and cost savings"""
        savings_kwh = baseline_kwh - actual_kwh
        savings_percent = (savings_kwh / baseline_kwh * 100) if baseline_kwh > 0 else 0
        cost_savings = savings_kwh * tariff
        co2_savings = savings_kwh * 0.82  # kg CO2
        
        return {
            'baseline_kwh': round(baseline_kwh, 2),
            'actual_kwh': round(actual_kwh, 2),
            'savings_kwh': round(savings_kwh, 2),
            'savings_percent': round(savings_percent, 2),
            'cost_savings': round(cost_savings, 2),
            'co2_savings': round(co2_savings, 2),
            'co2_tons': round(co2_savings / 1000, 3)
        }
    
    @staticmethod
    def simple_baseline(load_rt: float, baseline_kw_tr: float = 1.0) -> float:
        """Simple baseline: Baseline_kWh = Load_RT × Baseline_kW/TR"""
        return load_rt * baseline_kw_tr

class FinancialCalculator:
    """Financial analysis calculations"""
    
    @staticmethod
    def simple_payback(investment: float, annual_savings: float) -> float:
        """Calculate simple payback period in years"""
        if annual_savings <= 0:
            return 0.0
        return investment / annual_savings
    
    @staticmethod
    def npv(investment: float, annual_savings: float, years: int = 10, 
            discount_rate: float = 0.08) -> float:
        """Calculate Net Present Value"""
        cash_flows = [-investment] + [annual_savings] * years
        npv_value = sum(cf / ((1 + discount_rate) ** i) for i, cf in enumerate(cash_flows))
        return npv_value
    
    @staticmethod
    def irr(investment: float, annual_savings: float, years: int = 10) -> float:
        """Estimate Internal Rate of Return using approximation"""
        # Simple IRR approximation
        if investment <= 0:
            return 0.0
        
        total_return = annual_savings * years
        avg_annual_return = (total_return - investment) / years
        avg_investment = investment / 2
        
        return (avg_annual_return / avg_investment) * 100 if avg_investment > 0 else 0
