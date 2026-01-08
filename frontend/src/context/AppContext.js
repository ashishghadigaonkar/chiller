import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AppProvider = ({ children }) => {
  const [currentKPIs, setCurrentKPIs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [thresholds, setThresholds] = useState(null);
  const [uploads, setUploads] = useState([]);

  // Fetch current KPIs
  const fetchKPIs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/kpis/current`);
      setCurrentKPIs(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching KPIs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch threshold settings
  const fetchThresholds = async () => {
    try {
      const response = await axios.get(`${API}/settings/thresholds`);
      setThresholds(response.data);
    } catch (err) {
      console.error('Error fetching thresholds:', err);
    }
  };

  // Update threshold settings
  const updateThresholds = async (newThresholds) => {
    try {
      const response = await axios.post(`${API}/settings/thresholds`, newThresholds);
      setThresholds(response.data);
      return response.data;
    } catch (err) {
      console.error('Error updating thresholds:', err);
      throw err;
    }
  };

  // Fetch uploads
  const fetchUploads = async () => {
    try {
      const response = await axios.get(`${API}/uploads`);
      setUploads(response.data);
    } catch (err) {
      console.error('Error fetching uploads:', err);
    }
  };

  // Upload file
  const uploadFile = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      await fetchUploads();
      return response.data;
    } catch (err) {
      console.error('Error uploading file:', err);
      throw err;
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchKPIs();
    fetchThresholds();
    fetchUploads();
    
    // Refresh KPIs every 30 seconds
    const interval = setInterval(fetchKPIs, 30000);
    return () => clearInterval(interval);
  }, []);

  const value = {
    currentKPIs,
    loading,
    error,
    thresholds,
    uploads,
    fetchKPIs,
    fetchThresholds,
    updateThresholds,
    uploadFile,
    fetchUploads,
    API
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
