import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const KPICard = ({ 
  title, 
  value, 
  unit = '', 
  icon: Icon, 
  trend = null, 
  trendLabel = '', 
  status = 'neutral',
  className = '',
  loading = false
}) => {
  const statusColors = {
    good: 'border-green-500/30 bg-green-500/5',
    warning: 'border-yellow-500/30 bg-yellow-500/5',
    danger: 'border-red-500/30 bg-red-500/5',
    neutral: 'border-slate-800 bg-slate-950/50'
  };

  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-slate-500" />;
  };

  return (
    <div
      className={`
        kpi-card p-4 rounded-lg border card-hover
        ${statusColors[status]}
        ${className}
      `}
      data-testid={`kpi-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-sm text-slate-400 font-medium">{title}</p>
        </div>
        {Icon && (
          <div className="p-2 rounded-md bg-slate-900/50">
            <Icon className="w-5 h-5 text-sky-400" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-8 bg-slate-800 rounded animate-pulse" />
      ) : (
        <>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-bold text-slate-100 metric-value font-mono" data-testid="kpi-value">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-slate-500 font-medium">{unit}</span>
            )}
          </div>

          {trend !== null && (
            <div className="flex items-center gap-2">
              {getTrendIcon()}
              <span className="text-xs text-slate-400">{trendLabel}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default KPICard;
