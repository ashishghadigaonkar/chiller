import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

const AlertWidget = ({ alerts = [], loading = false }) => {
  const getAlertIcon = (level) => {
    switch (level) {
      case 'high':
        return <AlertCircle className="w-4 h-4" />;
      case 'medium':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50">
        <div className="h-6 bg-slate-800 rounded animate-pulse mb-3" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-800 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/50" data-testid="alert-widget">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-100">Active Alerts</h3>
        <span className="px-2 py-1 rounded-md bg-slate-800 text-xs font-mono text-slate-400" data-testid="alert-count">
          {alerts.length}
        </span>
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 mb-3">
            <Info className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-sm text-slate-400">No active alerts</p>
          <p className="text-xs text-slate-600 mt-1">System operating normally</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              data-testid={`alert-${alert.type}`}
              className={`
                p-3 rounded-md border alert-badge ${alert.level}
                flex items-start gap-3
              `}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getAlertIcon(alert.level)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-tight mb-1">
                  {alert.message}
                </p>
                {alert.equipment && (
                  <p className="text-xs opacity-75">
                    Equipment: {alert.equipment}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2 text-xs opacity-75">
                  <span>Value: {alert.value.toFixed(2)}</span>
                  <span>•</span>
                  <span>Threshold: {alert.threshold.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertWidget;
