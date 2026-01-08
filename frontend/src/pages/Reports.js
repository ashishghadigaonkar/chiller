import React from 'react';
import { useApp } from '../context/AppContext';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';

const Reports = () => {
  const { API } = useApp();

  const exportData = async (type) => {
    try {
      const endpoint = type === 'kpi' ? '/export/kpis' : '/export/baseline';
      const response = await axios.get(`${API}${endpoint}`);
      
      // Convert to CSV
      const data = response.data.data;
      const headers = Object.keys(data[0]);
      const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => row[h]).join(','))
      ].join('\n');
      
      // Download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.data.filename;
      a.click();
      
      toast.success('Export completed successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed');
    }
  };

  const reports = [
    {
      title: 'KPI Performance Report',
      description: 'Export 7-day plant performance data including efficiency metrics',
      icon: FileSpreadsheet,
      type: 'kpi'
    },
    {
      title: 'Baseline M&V Report',
      description: 'Export 30-day baseline comparison and savings data',
      icon: FileSpreadsheet,
      type: 'baseline'
    }
  ];

  return (
    <div className="space-y-6" data-testid="reports-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Reports & Exports</h1>
        <p className="text-slate-400">Download performance and M&V reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.type}
              data-testid={`report-card-${report.type}`}
              className="p-6 rounded-lg border border-slate-800 bg-slate-950/50 card-hover"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-sky-500/10">
                  <Icon className="w-6 h-6 text-sky-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-100 mb-2">{report.title}</h3>
                  <p className="text-sm text-slate-400 mb-4">{report.description}</p>
                  <Button
                    onClick={() => exportData(report.type)}
                    data-testid={`export-btn-${report.type}`}
                    className="bg-sky-500 hover:bg-sky-600 text-white"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-lg border border-slate-800 bg-slate-950/50">
        <h3 className="text-lg font-bold text-slate-100 mb-3">Report Information</h3>
        <div className="space-y-2 text-sm text-slate-400">
          <p>• Reports are generated in CSV format for easy analysis in Excel or other tools</p>
          <p>• KPI reports include hourly performance metrics</p>
          <p>• Baseline reports include daily comparison data and cumulative savings</p>
          <p>• All timestamps are in UTC format</p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
