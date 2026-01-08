import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import { Zap, TrendingDown, AlertCircle } from 'lucide-react';

const Optimization = () => {
  const { API } = useApp();
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRecommendation();
  }, []);

  const fetchRecommendation = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/optimization/recommend`);
      setRecommendation(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-slate-800 rounded-lg animate-pulse" />
      </div>
    );
  }

  const isPenalty = recommendation?.energy_penalty_percent > 5;

  return (
    <div className="space-y-6" data-testid="optimization-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Chiller Sequencing Optimization</h1>
        <p className="text-slate-400">Recommended chiller sequence for optimal efficiency</p>
      </div>

      {recommendation && (
        <div
          className={`
            p-6 rounded-lg border
            ${isPenalty ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-green-500/30 bg-green-500/5'}
          `}
          data-testid="optimization-summary"
        >
          <div className="flex items-start gap-4">
            {isPenalty ? (
              <AlertCircle className="w-8 h-8 text-yellow-500 flex-shrink-0" />
            ) : (
              <Zap className="w-8 h-8 text-green-500 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-100 mb-2">{recommendation.recommendation}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-sm text-slate-400">Current Efficiency</p>
                  <p className="text-2xl font-mono font-bold text-slate-100">
                    {recommendation.current_kw_tr.toFixed(3)}
                  </p>
                  <p className="text-xs text-slate-500">kW/TR</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Optimal Efficiency</p>
                  <p className="text-2xl font-mono font-bold text-green-400">
                    {recommendation.expected_kw_tr.toFixed(3)}
                  </p>
                  <p className="text-xs text-slate-500">kW/TR</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Energy Penalty</p>
                  <p className="text-2xl font-mono font-bold text-yellow-400">
                    {recommendation.energy_penalty_percent.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Cost Penalty</p>
                  <p className="text-2xl font-mono font-bold text-red-400">
                    ${recommendation.cost_penalty.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Recommended Sequence</h3>
          <div className="space-y-3">
            {recommendation?.recommended_sequence?.map((chiller, idx) => (
              <div
                key={idx}
                data-testid={`recommended-chiller-${chiller.name}`}
                className="p-3 rounded-lg bg-green-500/10 border border-green-500/30"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-green-400">{chiller.name}</span>
                  <span className="text-sm font-mono text-slate-300">
                    {chiller.kw_tr.toFixed(3)} kW/TR
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
                  <div>
                    <span className="block">Load:</span>
                    <span className="font-mono text-slate-200">{chiller.allocated_rt} RT</span>
                  </div>
                  <div>
                    <span className="block">Loading:</span>
                    <span className="font-mono text-slate-200">{chiller.loading_percent}%</span>
                  </div>
                  <div>
                    <span className="block">Power:</span>
                    <span className="font-mono text-slate-200">{chiller.kw} kW</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">Current Sequence</h3>
          <div className="space-y-3">
            {recommendation?.current_sequence?.map((chiller, idx) => (
              <div
                key={idx}
                data-testid={`current-chiller-${chiller.name}`}
                className="p-3 rounded-lg bg-slate-900 border border-slate-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-100">{chiller.name}</span>
                  <span className="text-sm font-mono text-slate-300">
                    {chiller.kw_tr.toFixed(3)} kW/TR
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
                  <div>
                    <span className="block">Load:</span>
                    <span className="font-mono text-slate-200">{chiller.allocated_rt} RT</span>
                  </div>
                  <div>
                    <span className="block">Loading:</span>
                    <span className="font-mono text-slate-200">{chiller.loading_percent}%</span>
                  </div>
                  <div>
                    <span className="block">Power:</span>
                    <span className="font-mono text-slate-200">{chiller.kw} kW</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Optimization;
