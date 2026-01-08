import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  Snowflake,
  Zap,
  TrendingUp,
  DollarSign,
  Leaf,
  FileText,
  Settings,
  Menu,
  X,
  Activity
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/upload', icon: Upload, label: 'Upload Data' },
    { path: '/chillers', icon: Snowflake, label: 'Chillers' },
    { path: '/optimization', icon: Zap, label: 'Optimization' },
    { path: '/baseline', icon: TrendingUp, label: 'M&V Baseline' },
    { path: '/financial', icon: DollarSign, label: 'Financial' },
    { path: '/carbon', icon: Leaf, label: 'Carbon' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-slate-950 border-r border-slate-800 z-50
          transition-all duration-300 ease-in-out
          ${isOpen ? 'w-64' : 'w-0 lg:w-16'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-sky-500" data-testid="logo-icon" />
              {isOpen && (
                <span className="font-bold text-xl text-slate-100" data-testid="logo-text">
                  ChillerOpt
                </span>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 overflow-y-auto" data-testid="sidebar-nav">
            <ul className="space-y-1 px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-md
                        transition-all duration-200
                        ${isActive
                          ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }
                      `}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {isOpen && <span className="font-medium">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};

const Header = ({ toggleSidebar }) => {
  return (
    <header className="h-16 glass border-b border-slate-800 sticky top-0 z-30" data-testid="app-header">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            data-testid="sidebar-toggle-btn"
            className="p-2 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold text-slate-100">Chiller Plant Optimization</h1>
            <p className="text-xs text-slate-500">Energy Management & M&V Dashboard</p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full status-pulse" data-testid="status-indicator" />
            <span className="text-sm text-slate-400">System Online</span>
          </div>
        </div>
      </div>
    </header>
  );
};

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      <div
        className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'}`}
      >
        <Header toggleSidebar={toggleSidebar} />
        
        <main className="p-6" data-testid="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
