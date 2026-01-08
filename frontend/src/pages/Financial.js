import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BarChartComponent } from '../components/Charts';
import KPICard from '../components/KPICard';
import { DollarSign, TrendingUp, Calendar, Percent } from 'lucide-react';
import axios from 'axios';

const Financial = () => {
  const { API } = useApp();
  const [metrics, setMetrics] = useState(null);
  const [cashflow, setCashflow] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [metricsResp, cashflowResp] = await Promise.all([
        axios.get(`${API}/financial/metrics`),
        axios.get(`${API}/financial/cashflow?years=10`)
      ]);
      setMetrics(metricsResp.data);
      setCashflow(cashflowResp.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="financial-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Financial Analysis</h1>
        <p className="text-slate-400">ROI, payback, and cashflow projections</p>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Investment"
            value={`$${(metrics.total_investment / 1000).toFixed(0)}k`}
            unit=""
            icon={DollarSign}
          />
          <KPICard
            title="Annual Savings"
            value={`$${(metrics.annual_savings / 1000).toFixed(1)}k`}
            unit="/year"
            icon={TrendingUp}
            status="good"
          />
          <KPICard
            title="Simple Payback"
            value={metrics.simple_payback.toFixed(1)}
            unit="years"
            icon={Calendar}
          />
          <KPICard
            title="IRR"
            value={metrics.irr.toFixed(1)}
            unit="%"
            icon={Percent}
            status="good"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">10-Year Cashflow</h3>
          <BarChartComponent
            data={cashflow}
            bars={[{ key: 'cashflow', name: 'Annual Cashflow', color: '#0ea5e9' }]}
            height={300}
            xKey="year"
          />
        </div>

        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Cumulative Cashflow</h3>
          <BarChartComponent
            data={cashflow}
            bars={[{ key: 'cumulative', name: 'Cumulative', color: '#22c55e' }]}
            height={300}
            xKey="year"
          />
        </div>
      </div>

      {metrics && (
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Financial Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Investment:</span>
                <span className="font-mono font-bold text-slate-100">
                  ${metrics.total_investment.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Annual Savings:</span>
                <span className="font-mono font-bold text-green-400">
                  ${metrics.annual_savings.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Simple Payback Period:</span>
                <span className="font-mono font-bold text-slate-100">
                  {metrics.simple_payback.toFixed(2)} years
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">NPV (10 years):</span>
                <span className="font-mono font-bold text-green-400">
                  ${metrics.npv.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">IRR:</span>
                <span className="font-mono font-bold text-green-400">
                  {metrics.irr.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Cumulative Savings (3yr):</span>
                <span className="font-mono font-bold text-green-400">
                  ${metrics.cumulative_savings.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Financial;
