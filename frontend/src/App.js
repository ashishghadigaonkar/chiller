import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@/App.css';
import { AppProvider } from './context/AppContext';
import { Toaster } from './components/ui/sonner';

// Layout
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import ChillerPerformance from './pages/ChillerPerformance';
import Optimization from './pages/Optimization';
import Baseline from './pages/Baseline';
import Financial from './pages/Financial';
import Carbon from './pages/Carbon';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="App">
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/chillers" element={<ChillerPerformance />} />
              <Route path="/optimization" element={<Optimization />} />
              <Route path="/baseline" element={<Baseline />} />
              <Route path="/financial" element={<Financial />} />
              <Route path="/carbon" element={<Carbon />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
          <Toaster position="top-right" theme="dark" />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
