import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import KPICard from '../components/KPICard';
import { Leaf, TreePine, Car, Lightbulb } from 'lucide-react';
import axios from 'axios';

const Carbon = () => {
  const { API } = useApp();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/baseline/summary`);
      setSummary(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const co2Tons = summary?.total_co2_savings_tons || 0;
  const treesEquivalent = Math.round(co2Tons * 40);
  const milesEquivalent = Math.round(co2Tons * 2500);
  const homesEquivalent = Math.round(co2Tons * 0.12);

  return (
    <div className="space-y-6" data-testid="carbon-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Carbon & ESG Impact</h1>
        <p className="text-slate-400">Environmental sustainability metrics</p>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="CO₂ Saved"
              value={co2Tons.toFixed(2)}
              unit="tons"
              icon={Leaf}
              status="good"
            />
            <KPICard
              title="Trees Equivalent"
              value={treesEquivalent.toLocaleString()}
              unit="trees"
              icon={TreePine}
              status="good"
            />
            <KPICard
              title="Miles Not Driven"
              value={milesEquivalent.toLocaleString()}
              unit="miles"
              icon={Car}
              status="good"
            />
            <KPICard
              title="Homes Powered"
              value={homesEquivalent}
              unit="homes/month"
              icon={Lightbulb}
              status="good"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-lg border border-green-500/30 bg-green-500/5">
              <h3 className="text-lg font-bold text-slate-100 mb-4">Emission Reductions</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-400">Total kWh Saved:</span>
                    <span className="font-mono font-bold text-green-400">
                      {summary.total_savings_kwh.toLocaleString()} kWh
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">CO₂ Emissions Factor:</span>
                    <span className="font-mono text-slate-300">0.82 kg/kWh</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-green-500/30">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total CO₂ Avoided:</span>
                    <span className="font-mono font-bold text-green-400 text-xl">
                      {(summary.total_co2_savings_kg / 1000).toFixed(2)} tons
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-lg border border-slate-800 bg-slate-950/50">
              <h3 className="text-lg font-bold text-slate-100 mb-4">Equivalency Calculations</h3>
              <div className="space-y-3 text-sm">
                <div className="p-3 rounded bg-slate-900/50">
                  <div className="flex items-center gap-2 mb-1">
                    <TreePine className="w-4 h-4 text-green-400" />
                    <span className="font-medium text-slate-100">Tree Seedlings</span>
                  </div>
                  <p className="text-slate-400">
                    Equivalent to <span className="font-mono text-green-400">{treesEquivalent}</span> tree
                    seedlings grown for 10 years
                  </p>
                </div>
                <div className="p-3 rounded bg-slate-900/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Car className="w-4 h-4 text-sky-400" />
                    <span className="font-medium text-slate-100">Vehicle Miles</span>
                  </div>
                  <p className="text-slate-400">
                    Equivalent to <span className="font-mono text-sky-400">{milesEquivalent.toLocaleString()}</span> miles
                    not driven by an average car
                  </p>
                </div>
                <div className="p-3 rounded bg-slate-900/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Lightbulb className="w-4 h-4 text-yellow-400" />
                    <span className="font-medium text-slate-100">Home Energy</span>
                  </div>
                  <p className="text-slate-400">
                    Can power <span className="font-mono text-yellow-400">{homesEquivalent}</span> homes for
                    one month
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Carbon;
