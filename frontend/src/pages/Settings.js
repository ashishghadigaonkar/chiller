import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const Settings = () => {
  const { thresholds, updateThresholds } = useApp();
  const [formData, setFormData] = useState({
    min_delta_t: 5.0,
    min_loading_percent: 30.0,
    max_approach_temp: 2.0,
    max_kw_tr: 1.5,
    tariff: 0.10,
    emission_factor: 0.82
  });

  useEffect(() => {
    if (thresholds) {
      setFormData(thresholds);
    }
  }, [thresholds]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseFloat(value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateThresholds(formData);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Settings</h1>
        <p className="text-slate-400">Configure thresholds and parameters</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-950/50 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100 mb-4">Alert Thresholds</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min_delta_t" className="text-slate-300">Min Delta-T (°F)</Label>
                  <Input
                    id="min_delta_t"
                    name="min_delta_t"
                    type="number"
                    step="0.1"
                    value={formData.min_delta_t}
                    onChange={handleChange}
                    data-testid="input-min-delta-t"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="min_loading_percent" className="text-slate-300">Min Loading (%)</Label>
                  <Input
                    id="min_loading_percent"
                    name="min_loading_percent"
                    type="number"
                    step="1"
                    value={formData.min_loading_percent}
                    onChange={handleChange}
                    data-testid="input-min-loading"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="max_approach_temp" className="text-slate-300">Max Approach Temp (°F)</Label>
                  <Input
                    id="max_approach_temp"
                    name="max_approach_temp"
                    type="number"
                    step="0.1"
                    value={formData.max_approach_temp}
                    onChange={handleChange}
                    data-testid="input-max-approach"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="max_kw_tr" className="text-slate-300">Max kW/TR</Label>
                  <Input
                    id="max_kw_tr"
                    name="max_kw_tr"
                    type="number"
                    step="0.1"
                    value={formData.max_kw_tr}
                    onChange={handleChange}
                    data-testid="input-max-kw-tr"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-100 mb-4">Financial Parameters</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tariff" className="text-slate-300">Electricity Tariff ($/kWh)</Label>
                  <Input
                    id="tariff"
                    name="tariff"
                    type="number"
                    step="0.01"
                    value={formData.tariff}
                    onChange={handleChange}
                    data-testid="input-tariff"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="emission_factor" className="text-slate-300">Emission Factor (kg CO₂/kWh)</Label>
                  <Input
                    id="emission_factor"
                    name="emission_factor"
                    type="number"
                    step="0.01"
                    value={formData.emission_factor}
                    onChange={handleChange}
                    data-testid="input-emission-factor"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            data-testid="save-settings-btn"
            className="bg-sky-500 hover:bg-sky-600 text-white"
          >
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
