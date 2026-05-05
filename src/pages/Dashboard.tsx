import React, { useEffect, useState, useRef, useMemo } from "react";
import { 
  AlertCircle, 
  CheckCircle2, 
  History, 
  Activity, 
  Map as MapIcon, 
  ShieldAlert, 
  Zap, 
  Droplets, 
  Trash2, 
  Construction,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// @ts-ignore
const L = window.L;

export default function DashboardPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const markersLayer = useRef<any>(null);

  useEffect(() => {
    fetch("/api/reports")
      .then(res => res.json())
      .then(data => {
        setReports(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch reports:", err);
        setLoading(false);
      });
  }, []);

  const filteredReports = useMemo(() => {
    if (filter === "All") return reports;
    return reports.filter(r => r.category.includes(filter));
  }, [reports, filter]);

  // Map Initialization
  useEffect(() => {
    if (mapRef.current && !loading) {
      // Check if map is already initialized on this element
      const container = mapRef.current;
      if (!(container as any)._leaflet_id && !leafletMap.current) {
        leafletMap.current = L.map(container).setView([31.4504, 73.1350], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(leafletMap.current);
        markersLayer.current = L.layerGroup().addTo(leafletMap.current);
      }
    }

    return () => {
      if (leafletMap.current) {
        leafletMap.current.off();
        leafletMap.current.remove();
        leafletMap.current = null;
        markersLayer.current = null;
      }
    };
  }, [loading]);

  // Marker Updates
  useEffect(() => {
    if (markersLayer.current && filteredReports.length >= 0) {
      markersLayer.current.clearLayers();
      filteredReports.forEach(r => {
        const color = r.status === 'Resolved' ? '#2DC653' : (r.severity_score > 7 ? '#E63946' : '#F4A261');
        const marker = L.circleMarker([r.lat, r.lng], {
          radius: 8,
          fillColor: color,
          color: "#fff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(markersLayer.current);

        marker.bindPopup(`
          <div class="p-2 space-y-1 font-sans">
            <p class="font-bold text-primary">${r.title || r.category}</p>
            <p class="text-[10px] uppercase font-bold text-slate-400">Status: ${r.status}</p>
            <p class="text-[10px] text-slate-600">Severity: ${r.severity_score || 7}/10</p>
            <div class="pt-1 mt-1 border-t border-slate-100 text-[9px] text-slate-400 italic">
              Predicted action: 48h
            </div>
          </div>
        `);
      });
    }
  }, [filteredReports]);

  return (
    <div className="space-y-8 pb-12" id="dashboard-root">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-4 border-b border-border-color">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-navy tracking-tight font-display uppercase">Unified Monitoring</h1>
          <p className="text-gray-text font-bold text-xs tracking-widest uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success-green animate-pulse" />
            Live System Pulse • Faisalabad Sector 4
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-navy/5 p-1.5 rounded-2xl border border-navy/10 overflow-x-auto no-scrollbar">
          {["All", "Road", "Water", "Electricity", "Sanitation"].map((cat) => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filter === cat ? 'bg-navy text-white shadow-bold' : 'text-gray-text hover:text-navy hover:bg-white/50'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 bg-navy rounded-[32px] p-8 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-blue/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10 flex flex-col justify-between h-full space-y-8">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl">
                <Activity className="w-5 h-5 text-accent-blue" />
              </div>
              <span className="px-3 py-1 bg-success-green/20 text-success-green border border-success-green/20 rounded-full text-[9px] font-black uppercase tracking-widest">
                Active Cycle
              </span>
            </div>
            <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2">Total Citizen Reports</p>
              <h4 className="text-5xl font-black font-display tracking-tighter">2,847</h4>
            </div>
          </div>
        </div>

        <div className="bg-white border border-border-color rounded-[32px] p-8 flex flex-col justify-between shadow-sm hover:shadow-bold transition-all group">
          <div className="p-3 bg-error-red/5 text-error-red rounded-xl w-fit">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-text uppercase tracking-widest mb-1">Critical Faults</p>
            <h4 className="text-4xl font-black font-display text-navy">23</h4>
          </div>
        </div>

        <div className="bg-white border border-border-color rounded-[32px] p-8 flex flex-col justify-between shadow-sm hover:shadow-bold transition-all group">
          <div className="p-3 bg-success-green/5 text-success-green rounded-xl w-fit">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-text uppercase tracking-widest mb-1">Weekly Solved</p>
            <h4 className="text-4xl font-black font-display text-navy">184</h4>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-navy uppercase tracking-[0.2em] flex items-center gap-3">
              <div className="w-2 h-2 bg-navy rounded-full" /> Spatial Intelligence
            </h3>
            <div className="flex gap-4">
              <LegendItem color="bg-error-red" label="Critical" />
              <LegendItem color="bg-warning" label="Warning" />
              <LegendItem color="bg-success-green" label="Clear" />
            </div>
          </div>
          <div className="h-[500px] bg-white rounded-[40px] border border-border-color shadow-bold overflow-hidden relative z-0" ref={mapRef}>
            {loading && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-10 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy"></div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black text-navy uppercase tracking-[0.2em] flex items-center gap-3">
              <div className="w-2 h-2 bg-accent-blue rounded-full" /> AI Inference
            </h3>
            <span className="text-[10px] font-black text-gray-text uppercase tracking-widest">Next 30D</span>
          </div>
          
          <div className="space-y-4">
            <PredictionItem area="Gulberg A" type="Water Main Corrosion" days={4} conf="98%" />
            <PredictionItem area="People's Colony" type="Transformer Overload" days={12} conf="92%" />
            <PredictionItem area="Madina Town" type="Sewage Blockage" days={3} conf="89%" />
            <PredictionItem area="Model Town" type="Grid Instability" days={19} conf="85%" />
          </div>

          <div className="p-8 bg-navy/5 border border-navy/10 rounded-[32px] space-y-4">
            <h4 className="text-[10px] font-black text-navy uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Preventive System
            </h4>
            <p className="text-sm font-medium text-navy/70 leading-relaxed">
              Analyzing <span className="font-black text-navy">4.2M historical data points</span> across Faisalabad. 
              Efficiency raised by 22% via predictive maintenance.
            </p>
          </div>
        </div>
      </div>

      {/* Reports List - Compact List Pattern */}
      <div className="space-y-6">
        <h3 className="text-[10px] font-black text-navy uppercase tracking-[0.2em] flex items-center gap-3">
          <div className="w-2 h-2 bg-navy rounded-full" /> Transaction Ledger
        </h3>
        <div className="bg-white border border-border-color rounded-[32px] overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 divide-y divide-border-color">
            <AnimatePresence>
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={report.id} 
                    className="p-6 hover:bg-navy/5 flex items-center justify-between group transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-[1.5px] ${getStatusBorder(report.status)}`}>
                        {getCategoryIcon(report.category)}
                      </div>
                      <div>
                        <h4 className="font-black text-navy font-display uppercase text-sm tracking-tight">{report.title || report.category}</h4>
                        <p className="text-[10px] text-gray-text flex items-center gap-2 font-bold uppercase tracking-widest mt-1">
                          <MapPinIcon /> {report.category} Zone 4 • {Math.floor(Math.random() * 59)}m ago
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="hidden sm:block text-right">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusStyles(report.status)}`}>
                          {report.status}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-navy group-hover:translate-x-1 transition-all" />
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 bg-navy/5 rounded-full flex items-center justify-center text-navy/20">
                    <History className="w-10 h-10" />
                  </div>
                  <div>
                    <h5 className="text-sm font-black text-navy uppercase tracking-widest">Clear Records</h5>
                    <p className="text-xs font-bold text-gray-text uppercase tracking-widest mt-1">No active incidents found in this filter.</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

    </div>
  );
}

function StatCard({ icon, label, value, badge = null, color = "text-primary", highlight = false }: any) {
  return (
    <div className={`p-6 rounded-3xl transition-all ${highlight ? 'bg-white border-2 border-accent shadow-bold ring-4 ring-accent/5' : 'bg-white border border-slate-100 shadow-sm hover:shadow-bold'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${highlight ? 'bg-accent/10 text-accent' : 'bg-slate-50 text-slate-400'}`}>
          {icon}
        </div>
        {badge}
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h4 className={`text-4xl font-bold font-display ${color}`}>{value}</h4>
    </div>
  );
}

function PredictionItem({ area, type, days, conf }: any) {
  return (
    <div className="p-5 bg-white border-l-4 border-accent rounded-r-3xl rounded-l-lg shadow-sm hover:shadow-md transition-all">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">{area}</p>
          <h5 className="font-bold text-primary text-sm mt-1">{type}</h5>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-accent">{days}d left</p>
          <p className="text-[9px] font-bold text-slate-300 uppercase">{conf} Confidence</p>
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: any) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function MapPinIcon() {
  return <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
}

function getCategoryIcon(cat: string) {
  const c = cat.toLowerCase();
  if (c.includes("road")) return <Construction className="w-5 h-5" />;
  if (c.includes("water")) return <Droplets className="w-5 h-5" />;
  if (c.includes("elec")) return <Zap className="w-5 h-5" />;
  if (c.includes("sani")) return <Trash2 className="w-5 h-5" />;
  return <AlertCircle className="w-5 h-5" />;
}

function getStatusBorder(status: string) {
  if (status === 'Resolved') return 'border-success/20 bg-success/5 text-success';
  if (status === 'In Progress') return 'border-warning/20 bg-warning/5 text-warning';
  return 'border-primary/20 bg-primary/5 text-primary';
}

function getStatusStyles(status: string) {
  switch(status) {
    case 'Resolved': return 'bg-success text-white';
    case 'In Progress': return 'bg-warning text-white';
    case 'Assigned': return 'bg-blue-500 text-white';
    default: return 'bg-slate-100 text-slate-500';
  }
}
