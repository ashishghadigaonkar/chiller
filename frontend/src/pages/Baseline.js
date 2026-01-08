import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AreaChartComponent } from '../components/Charts';
import KPICard from '../components/KPICard';
import { TrendingUp, DollarSign, Leaf, Zap } from 'lucide-react';
import axios from 'axios';

const Baseline = () => {
  const { API } = useApp();
  const [comparison, setComparison] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [compResp, summResp] = await Promise.all([
        axios.get(`${API}/baseline/comparison?days=30`),
        axios.get(`${API}/baseline/summary`)
      ]);
      setComparison(compResp.data);
      setSummary(summResp.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="baseline-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">M&V Baseline Comparison</h1>
        <p className="text-slate-400">Energy savings measurement & verification</p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Savings"
            value={summary.total_savings_kwh.toLocaleString()}
            unit="kWh"
            icon={Zap}
            status="good"
          />
          <KPICard
            title="Avg Savings"
            value={summary.avg_savings_percent.toFixed(1)}
            unit="%"
            icon={TrendingUp}
            status="good"
          />
          <KPICard
            title="Cost Savings"
            value={`$${summary.total_cost_savings.toLocaleString()}`}
            unit=""
            icon={DollarSign}
            status="good"
          />
          <KPICard
            title="CO₂ Avoided"
            value={summary.total_co2_savings_tons.toFixed(2)}
            unit="tons"
            icon={Leaf}
            status="good"
          />
        </div>
      )}

      <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
        <h3 className="text-lg font-bold text-slate-100 mb-4">Baseline vs Actual (30 Days)</h3>
        <AreaChartComponent
          data={comparison}
          height={350}
          areas={[
            { key: 'baseline_kwh', name: 'Baseline kWh', color: '#64748b' },
            { key: 'actual_kwh', name: 'Actual kWh', color: '#0ea5e9' }
          ]}
        />
      </div>

      <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
        <h3 className="text-lg font-bold text-slate-100 mb-4">Cumulative Savings</h3>
        <AreaChartComponent
          data={comparison}
          height={300}
          areas={[{ key: 'cumulative_savings_kwh', name: 'Cumulative Savings (kWh)', color: '#22c55e' }]}
        />
      </div>
    </div>
  );
};

export default Baseline;
