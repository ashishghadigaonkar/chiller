import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { LineChartComponent, BarChartComponent } from '../components/Charts';
import axios from 'axios';

const ChillerPerformance = () => {
  const { currentKPIs, loading, API } = useApp();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/kpis/history?hours=24`);
      setHistory(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const chillerComparisonData = currentKPIs?.chillers
    .filter(c => c.status === 'running')
    .map(c => ({
      name: c.name,
      kw_tr: c.kw_tr,
      loading: c.loading_percent,
      kw: c.kw
    })) || [];

  return (
    <div className="space-y-6" data-testid="chiller-performance-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Chiller Performance</h1>
        <p className="text-slate-400">Individual chiller metrics and comparison</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Efficiency Comparison (kW/TR)</h3>
          <BarChartComponent
            data={chillerComparisonData}
            bars={[{ key: 'kw_tr', name: 'kW/TR', color: '#0ea5e9' }]}
            height={300}
          />
        </div>

        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Loading Comparison (%)</h3>
          <BarChartComponent
            data={chillerComparisonData}
            bars={[{ key: 'loading', name: 'Loading %', color: '#22c55e' }]}
            height={300}
          />
        </div>
      </div>

      <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
        <h3 className="text-lg font-bold text-slate-100 mb-4">Plant Efficiency Trend (24h)</h3>
        <LineChartComponent
          data={history}
          height={350}
          lines={[
            { key: 'plant_kw_tr', name: 'Plant kW/TR', color: '#0ea5e9' },
            { key: 'total_rt', name: 'Total RT', color: '#22c55e' }
          ]}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentKPIs?.chillers?.map((chiller) => (
          <div
            key={chiller.name}
            data-testid={`chiller-detail-${chiller.name.toLowerCase()}`}
            className="p-4 rounded-lg border border-slate-800 bg-slate-950/50"
          >
            <h3 className="text-lg font-bold text-slate-100 mb-3">{chiller.name}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-mono text-slate-100">{chiller.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Capacity:</span>
                <span className="font-mono text-slate-100">{chiller.capacity_rt} RT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Load:</span>
                <span className="font-mono text-slate-100">{chiller.load_rt} RT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">kW/TR:</span>
                <span className="font-mono text-slate-100">{chiller.kw_tr.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">COP:</span>
                <span className="font-mono text-slate-100">{chiller.cop.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Running Hours:</span>
                <span className="font-mono text-slate-100">{chiller.running_hours.toFixed(1)}h</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChillerPerformance;
