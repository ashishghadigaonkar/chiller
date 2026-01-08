import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import KPICard from '../components/KPICard';
import AlertWidget from '../components/AlertWidget';
import { LineChartComponent } from '../components/Charts';
import {
  Activity,
  Thermometer,
  Zap,
  TrendingUp,
  Droplets,
  Wind,
  Snowflake
} from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const { currentKPIs, loading, API } = useApp();
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchAlerts();
    fetchHistory();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoadingAlerts(true);
      const response = await axios.get(`${API}/alerts/active`);
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoadingAlerts(false);
    }
  };

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await axios.get(`${API}/kpis/history?hours=24`);
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const getKPIStatus = (value, threshold, inverse = false) => {
    if (inverse) {
      if (value > threshold * 1.1) return 'danger';
      if (value > threshold) return 'warning';
      return 'good';
    } else {
      if (value < threshold * 0.9) return 'danger';
      if (value < threshold) return 'warning';
      return 'good';
    }
  };

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Plant Overview</h1>
        <p className="text-slate-400">Real-time chiller plant performance and KPIs</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Cooling Load"
          value={currentKPIs?.total_rt?.toFixed(1) || '0'}
          unit="RT"
          icon={Snowflake}
          loading={loading}
          status="neutral"
        />
        <KPICard
          title="Plant Power"
          value={currentKPIs?.plant_kw?.toFixed(1) || '0'}
          unit="kW"
          icon={Zap}
          loading={loading}
          status="neutral"
        />
        <KPICard
          title="Plant Efficiency"
          value={currentKPIs?.plant_kw_tr?.toFixed(3) || '0'}
          unit="kW/TR"
          icon={TrendingUp}
          loading={loading}
          status={currentKPIs ? getKPIStatus(currentKPIs.plant_kw_tr, 1.0, true) : 'neutral'}
        />
        <KPICard
          title="COP"
          value={currentKPIs?.plant_cop?.toFixed(2) || '0'}
          unit=""
          icon={Activity}
          loading={loading}
          status={currentKPIs ? getKPIStatus(currentKPIs.plant_cop, 3.0, false) : 'neutral'}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="CHW Delta-T"
          value={currentKPIs?.chw_delta_t?.toFixed(1) || '0'}
          unit="°F"
          icon={Thermometer}
          loading={loading}
          status={currentKPIs ? getKPIStatus(currentKPIs.chw_delta_t, 5.0, false) : 'neutral'}
        />
        <KPICard
          title="CW Delta-T"
          value={currentKPIs?.cw_delta_t?.toFixed(1) || '0'}
          unit="°F"
          icon={Thermometer}
          loading={loading}
        />
        <KPICard
          title="Ambient Temp"
          value={currentKPIs?.ambient_temp?.toFixed(1) || '0'}
          unit="°F"
          icon={Wind}
          loading={loading}
        />
        <KPICard
          title="Active Chillers"
          value={currentKPIs?.chillers?.filter(c => c.status === 'running').length || '0'}
          unit="units"
          icon={Snowflake}
          loading={loading}
        />
      </div>

      {/* Charts and Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Trend Chart */}
        <div className="lg:col-span-2 p-4 rounded-lg border border-slate-800 bg-slate-950/50">
          <h3 className="text-lg font-bold text-slate-100 mb-4">24-Hour Performance Trend</h3>
          {loadingHistory ? (
            <div className="h-72 bg-slate-800 rounded animate-pulse" />
          ) : (
            <LineChartComponent
              data={history}
              height={288}
              lines={[
                { key: 'plant_kw_tr', name: 'kW/TR', color: '#0ea5e9' },
                { key: 'plant_cop', name: 'COP', color: '#22c55e' }
              ]}
            />
          )}
        </div>

        {/* Alerts */}
        <div>
          <AlertWidget alerts={alerts} loading={loadingAlerts} />
        </div>
      </div>

      {/* Chiller Status Grid */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-4">Chiller Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-slate-800 rounded-lg animate-pulse" />
            ))
          ) : (
            currentKPIs?.chillers?.map((chiller) => (
              <div
                key={chiller.name}
                data-testid={`chiller-card-${chiller.name.toLowerCase()}`}
                className={`
                  p-4 rounded-lg border card-hover
                  ${
                    chiller.status === 'running'
                      ? 'border-green-500/30 bg-green-500/5'
                      : 'border-slate-800 bg-slate-950/50'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-slate-100">{chiller.name}</h3>
                  <span
                    className={`
                      px-2 py-1 rounded-md text-xs font-medium
                      ${
                        chiller.status === 'running'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-slate-800 text-slate-400'
                      }
                    `}
                  >
                    {chiller.status.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Load:</span>
                    <span className="font-mono font-bold text-slate-100">
                      {chiller.load_rt.toFixed(1)} RT
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Loading:</span>
                    <span className="font-mono font-bold text-slate-100">
                      {chiller.loading_percent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Power:</span>
                    <span className="font-mono font-bold text-slate-100">
                      {chiller.kw.toFixed(1)} kW
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Efficiency:</span>
                    <span className="font-mono font-bold text-slate-100">
                      {chiller.kw_tr.toFixed(3)} kW/TR
                    </span>
                  </div>
                </div>

                {/* Progress bar for loading */}
                <div className="mt-3">
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-500 transition-all duration-300"
                      style={{ width: `${chiller.loading_percent}%` }}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
