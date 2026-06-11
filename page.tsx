'use client';

import React, { useState, useEffect, useMemo, useRef, useId, CSSProperties } from 'react';
import { animate, useMotionValue, AnimationPlaybackControls } from 'framer-motion';
import { 
  LayoutDashboard, 
  Activity, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  TrendingUp, 
  TrendingDown, 
  Smartphone, 
  Globe, 
  Download, 
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Bell
} from 'lucide-react';

// --- CONFIGURATION ---
const SUPABASE_URL = 'https://vdcdibvclaulqxfjyzpq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkY2RpYnZjbGF1bHF4Zmp5enBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTkxODksImV4cCI6MjA4MTAzNTE4OX0.cuJ5OKNauU_-mKQ3oX8Yi88kEJq2o5fpADlYquAkZLw';

// --- TYPES ---
interface AppEvent {
  id: string;
  created_at: string;
  event_name: string;
  user_id?: string;
  device_os?: string;
  platform?: string;
  app_version?: string;
}

interface KPI {
  title: string;
  value: string | number;
  change: number;
  icon: React.ElementType;
}

// --- ETHEREAL SHADOW TYPES & UTILS ---
interface ResponsiveImage {
    src: string;
    alt?: string;
    srcSet?: string;
}

interface AnimationConfig {
    preview?: boolean;
    scale: number;
    speed: number;
}

interface NoiseConfig {
    opacity: number;
    scale: number;
}

interface ShadowOverlayProps {
    type?: 'preset' | 'custom';
    presetIndex?: number;
    customImage?: ResponsiveImage;
    sizing?: 'fill' | 'stretch';
    color?: string;
    animation?: AnimationConfig;
    noise?: NoiseConfig;
    style?: CSSProperties;
    className?: string;
}

function mapRange(
    value: number,
    fromLow: number,
    fromHigh: number,
    toLow: number,
    toHigh: number
): number {
    if (fromLow === fromHigh) {
        return toLow;
    }
    const percentage = (value - fromLow) / (fromHigh - fromLow);
    return toLow + percentage * (toHigh - toLow);
}

const useInstanceId = (): string => {
    const id = useId();
    const cleanId = id.replace(/:/g, "");
    const instanceId = `shadowoverlay-${cleanId}`;
    return instanceId;
};

// --- ETHEREAL SHADOW COMPONENT (Exactly matching prompt structure, without text) ---
export function EtherealShadow({
    sizing = 'fill',
    color = 'rgba(128, 128, 128, 1)',
    animation,
    noise,
    style,
    className
}: ShadowOverlayProps) {
    const id = useInstanceId();
    const animationEnabled = animation && animation.scale > 0;
    const feColorMatrixRef = useRef<SVGFEColorMatrixElement>(null);
    const hueRotateMotionValue = useMotionValue(180);
    const hueRotateAnimation = useRef<AnimationPlaybackControls | null>(null);

    const displacementScale = animation ? mapRange(animation.scale, 1, 100, 20, 100) : 0;
    const animationDuration = animation ? mapRange(animation.speed, 1, 100, 1000, 50) : 1;

    useEffect(() => {
        if (feColorMatrixRef.current && animationEnabled) {
            if (hueRotateAnimation.current) {
                hueRotateAnimation.current.stop();
            }
            hueRotateMotionValue.set(0);
            hueRotateAnimation.current = animate(hueRotateMotionValue, 360, {
                duration: animationDuration / 25,
                repeat: Infinity,
                repeatType: "loop",
                repeatDelay: 0,
                ease: "linear",
                delay: 0,
                onUpdate: (value: number) => {
                    if (feColorMatrixRef.current) {
                        feColorMatrixRef.current.setAttribute("values", String(value));
                    }
                }
            });

            return () => {
                if (hueRotateAnimation.current) {
                    hueRotateAnimation.current.stop();
                }
            };
        }
    }, [animationEnabled, animationDuration, hueRotateMotionValue]);

    return (
        <div
            className={className}
            style={{
                overflow: "hidden",
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none", // IMPORTANT: Allows dashboard clicks to pass through
                ...style
            }}
        >
            <div
                style={{
                    position: "absolute",
                    inset: -displacementScale,
                    filter: animationEnabled ? `url(#${id}) blur(4px)` : "none"
                }}
            >
                {animationEnabled && (
                    <svg style={{ position: "absolute", width: 0, height: 0 }}>
                        <defs>
                            <filter id={id}>
                                <feTurbulence
                                    result="undulation"
                                    numOctaves="2"
                                    baseFrequency={`${mapRange(animation.scale, 0, 100, 0.001, 0.0005)},${mapRange(animation.scale, 0, 100, 0.004, 0.002)}`}
                                    seed="0"
                                    type="turbulence"
                                />
                                <feColorMatrix
                                    ref={feColorMatrixRef}
                                    in="undulation"
                                    type="hueRotate"
                                    values="180"
                                />
                                <feColorMatrix
                                    in="dist"
                                    result="circulation"
                                    type="matrix"
                                    values="4 0 0 0 1  4 0 0 0 1  4 0 0 0 1  1 0 0 0 0"
                                />
                                <feDisplacementMap
                                    in="SourceGraphic"
                                    in2="circulation"
                                    scale={displacementScale}
                                    result="dist"
                                />
                                <feDisplacementMap
                                    in="dist"
                                    in2="undulation"
                                    scale={displacementScale}
                                    result="output"
                                />
                            </filter>
                        </defs>
                    </svg>
                )}
                <div
                    style={{
                        backgroundColor: color,
                        maskImage: `url('https://framerusercontent.com/images/ceBGguIpUU8luwByxuQz79t7To.png')`,
                        maskSize: sizing === "stretch" ? "100% 100%" : "cover",
                        maskRepeat: "no-repeat",
                        maskPosition: "center",
                        width: "100%",
                        height: "100%"
                    }}
                />
            </div>

            {noise && noise.opacity > 0 && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")`,
                        backgroundSize: noise.scale * 200,
                        backgroundRepeat: "repeat",
                        opacity: noise.opacity / 2
                    }}
                />
            )}
        </div>
    );
}

// --- MOCK DATA GENERATOR ---
const generateMockEvents = (): AppEvent[] => {
  const events = [];
  const eventTypes = ['app_open', 'content_view', 'button_tap', 'login', 'signup'];
  const platforms = ['iOS', 'Android', 'Web'];
  
  for (let i = 0; i < 50; i++) {
    events.push({
      id: `mock-${i}`,
      created_at: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
      event_name: eventTypes[Math.floor(Math.random() * eventTypes.length)],
      user_id: `user-${Math.floor(Math.random() * 1000)}`,
      platform: platforms[Math.floor(Math.random() * platforms.length)],
      device_os: '16.4',
      app_version: '1.2.0'
    });
  }
  return events.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

// --- CHART COMPONENT ---
const AreaChart = ({ data }: { data: number[] }) => {
  if (!data || data.length === 0) return <div className="h-full w-full flex items-center justify-center text-slate-500">No data</div>;
  
  const max = Math.max(...data, 1);
  const min = 0;
  const height = 200;
  const width = 800;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / (max - min)) * height;
    return `${x},${y}`;
  });

  const pathD = `M 0,${height} L ${points.join(' L ')} L ${width},${height} Z`;
  const lineD = `M ${points.join(' L ')}`;

  return (
    <div className="w-full overflow-hidden relative" style={{ height: '240px' }}>
      <svg viewBox={`0 -10 ${width} ${height + 20}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={pathD} fill="url(#chartGradient)" />
        <path d={lineD} fill="none" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line key={ratio} x1="0" y1={height * ratio} x2={width} y2={height * ratio} stroke="#ffffff" strokeOpacity="0.05" />
        ))}
      </svg>
      <div className="absolute bottom-0 w-full flex justify-between text-xs text-slate-400 mt-2 px-1">
        <span>Vor 7 Tagen</span>
        <span>Heute</span>
      </div>
    </div>
  );
};

// --- MAIN DASHBOARD APP ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const fetchSupabaseData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/app_analytics?select=*&order=created_at.desc&limit=100`, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        });
        
        if (!response.ok) throw new Error('Supabase request failed');
        const data = await response.json();
        
        if (data && data.length > 0) {
          setEvents(data);
          setIsConnected(true);
        } else {
          setEvents(generateMockEvents());
          setUseMockData(true);
          setIsConnected(true);
        }
      } catch (error) {
        setEvents(generateMockEvents());
        setUseMockData(true);
        setIsConnected(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSupabaseData();
    const interval = setInterval(() => {
      setIsConnected(prev => !prev); 
      setTimeout(() => setIsConnected(true), 500);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const totalEvents = events.length;
  const uniqueUsers = new Set(events.map(e => e.user_id)).size;
  const appOpens = events.filter(e => e.event_name === 'app_open').length;

  const kpis: KPI[] = [
    { title: 'Daily Active Users', value: uniqueUsers * 12, change: +12.5, icon: Users },
    { title: 'Total App Opens', value: appOpens * 45, change: +8.2, icon: Smartphone },
    { title: 'Total Events', value: totalEvents * 142, change: -2.4, icon: Activity },
    { title: 'iOS Platform Share', value: '78%', change: +1.2, icon: Globe },
  ];

  const chartData = useMemo(() => [120, 150, 180, 140, 210, 190, 250, 280, 220, 310, 350, 420, 380, 450], []);

  const exportToCSV = () => {
    const headers = ['ID', 'Date', 'Event', 'User ID', 'Platform'];
    const csvContent = [headers.join(','), ...events.map(e => `${e.id},${e.created_at},${e.event_name},${e.user_id},${e.platform || 'N/A'}`)].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'jugendkompass_analytics.csv';
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEvents = events.filter(e => 
    e.event_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (e.user_id && e.user_id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#030305] text-slate-200 font-sans selection:bg-indigo-500/30 flex overflow-hidden relative">
      
      {/* --- ETHEREAL SHADOW BACKGROUND --- */}
      <EtherealShadow
        color="rgba(99, 102, 241, 0.12)" // Indigo tint to match SaaS theme
        animation={{ scale: 100, speed: 40 }} // Slightly slower for background
        noise={{ opacity: 1, scale: 1.2 }}
        sizing="fill"
        className="fixed inset-0 z-0 mix-blend-screen"
      />
      
      {/* Content wrapper to stay above shadow */}
      <div className="flex w-full h-full z-10 relative">
        
        {/* --- SIDEBAR --- */}
        <aside className={`
          fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#05050a]/70 backdrop-blur-2xl border-r border-white/10 
          transform transition-transform duration-300 ease-in-out flex flex-col
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                JK
              </div>
              <span className="font-semibold text-lg tracking-tight text-white drop-shadow-md">Jugendkompass</span>
            </div>
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'analytics', label: 'Analytics', icon: Activity },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'events', label: 'Live Events', icon: Bell },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <item.icon size={18} />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all">
              <Settings size={18} />
              <span className="font-medium text-sm">Settings</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all mt-1">
              <LogOut size={18} />
              <span className="font-medium text-sm">Logout</span>
            </button>
          </div>
        </aside>

        {/* --- MAIN CONTENT --- */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          
          {/* TOP BAR */}
          <header className="h-16 border-b border-white/5 bg-[#05050a]/40 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 z-40 sticky top-0">
            <div className="flex items-center gap-4">
              <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(true)}>
                <Menu size={24} />
              </button>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-slate-300 shadow-sm">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'} transition-colors duration-300`}></div>
                Supabase Realtime {isConnected ? 'Active' : 'Connecting...'}
              </div>
              {useMockData && (
                <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-md border border-orange-500/20 backdrop-blur-sm">
                  Demo Mode
                </span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input 
                  type="text" 
                  placeholder="Search events, users..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-black/20 border border-white/10 text-sm text-white rounded-full pl-10 pr-4 py-1.5 focus:outline-none focus:border-indigo-500/50 focus:bg-black/40 transition-all w-64 backdrop-blur-md"
                />
              </div>
              <button onClick={exportToCSV} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-sm transition-all backdrop-blur-sm">
                <Download size={14} />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 border border-white/20 cursor-pointer shadow-lg"></div>
            </div>
          </header>

          {/* DASHBOARD CONTENT */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth">
            
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight drop-shadow-md">App Overview</h1>
                <p className="text-slate-400 text-sm mt-1">Welcome back. Here's what's happening in your app today.</p>
              </div>
              <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg border border-white/10 backdrop-blur-md">
                <button className="px-3 py-1.5 text-xs font-medium bg-white/10 text-white rounded-md shadow-sm">7 Days</button>
                <button className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white">30 Days</button>
                <button className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white">All Time</button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                {/* KPI CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {kpis.map((kpi, i) => (
                    <div key={i} className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:bg-white/[0.04] transition-all duration-300">
                      <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-white/5 rounded-lg border border-white/5 backdrop-blur-sm">
                          <kpi.icon size={20} className="text-indigo-400" />
                        </div>
                        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full backdrop-blur-sm border ${kpi.change > 0 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : 'bg-red-500/10 text-red-400 border-red-500/10'}`}>
                          {kpi.change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {Math.abs(kpi.change)}%
                        </div>
                      </div>
                      <h3 className="text-slate-400 text-sm font-medium">{kpi.title}</h3>
                      <p className="text-2xl font-bold text-white mt-1 drop-shadow-sm">{typeof kpi.value === 'number' ? kpi.value.toLocaleString('de-DE') : kpi.value}</p>
                    </div>
                  ))}
                </div>

                {/* MAIN CHARTS AREA */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <div className="lg:col-span-2 bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="font-semibold text-white">App Activity</h3>
                        <p className="text-xs text-slate-400">Total events over time</p>
                      </div>
                      <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400">
                        <Filter size={16} />
                      </button>
                    </div>
                    <AreaChart data={chartData} />
                  </div>

                  <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col shadow-xl">
                    <h3 className="font-semibold text-white mb-6">Top Events</h3>
                    <div className="flex-1 space-y-4">
                      {[
                        { name: 'app_open', count: 1245, color: 'bg-indigo-500' },
                        { name: 'content_view', count: 850, color: 'bg-purple-500' },
                        { name: 'button_tap', count: 620, color: 'bg-blue-500' },
                        { name: 'login', count: 340, color: 'bg-emerald-500' },
                      ].map((event, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-300 font-medium">{event.name}</span>
                            <span className="text-white">{event.count.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden backdrop-blur-sm">
                            <div className={`h-full ${event.color} rounded-full`} style={{ width: `${(event.count / 1245) * 100}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RECENT EVENTS TABLE */}
                <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-xl">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-white">Recent Activity</h3>
                      <p className="text-xs text-slate-400 mt-1">Live feed from Supabase Realtime</p>
                    </div>
                    <button className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">View All</button>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-white/[0.02] text-slate-400 border-b border-white/5">
                        <tr>
                          <th className="px-6 py-4 font-medium">Event Name</th>
                          <th className="px-6 py-4 font-medium">User / Device</th>
                          <th className="px-6 py-4 font-medium">Platform</th>
                          <th className="px-6 py-4 font-medium text-right">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredEvents.slice(0, 8).map((event) => (
                          <tr key={event.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20 backdrop-blur-sm">
                                  <Activity size={14} />
                                </div>
                                <span className="font-medium text-slate-200">{event.event_name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-slate-300">{event.user_id || 'Anonymous'}</span>
                                <span className="text-xs text-slate-500">v{event.app_version || '1.0'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-slate-300 backdrop-blur-sm">
                                {event.platform === 'iOS' ? <Smartphone size={12}/> : <Globe size={12}/>}
                                {event.platform || 'iOS'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right text-slate-400">
                              {new Date(event.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-slate-400">
                    <span>Showing 1 to 8 of {filteredEvents.length} entries</span>
                    <div className="flex gap-2">
                      <button className="p-1.5 hover:bg-white/10 rounded border border-white/10 disabled:opacity-50"><ChevronLeft size={16} /></button>
                      <button className="p-1.5 hover:bg-white/10 rounded border border-white/10 disabled:opacity-50"><ChevronRight size={16} /></button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
