import React, { useState, useEffect } from "react";
import { CheckCircle2, XCircle, RefreshCw, Activity, Database, Brain, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TestResult {
  name: string;
  type: "SMOKE" | "API";
  status: "PENDING" | "PASS" | "FAIL";
  latency?: number;
  message?: string;
}

const PAGE_LIST = [
  { name: "Home", path: "/" },
  { name: "Report", path: "/report" },
  { name: "Dashboard", path: "/dashboard" },
  { name: "Gov Portal", path: "/gov" },
  { name: "Volunteer", path: "/volunteer" }
];

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    const initialTests: TestResult[] = [
      ...PAGE_LIST.map(p => ({ name: `Page: ${p.name}`, type: "SMOKE" as const, status: "PENDING" as const })),
      { name: "Supabase DB", type: "API", status: "PENDING" },
      { name: "Gemini AI", type: "API", status: "PENDING" }
    ];
    setResults(initialTests);

    // Smoke Tests
    for (let i = 0; i < PAGE_LIST.length; i++) {
      const page = PAGE_LIST[i];
      const start = Date.now();
      try {
        const res = await fetch(page.path);
        const status = res.ok ? "PASS" : "FAIL";
        updateResult(i, status, Date.now() - start);
      } catch (err) {
        updateResult(i, "FAIL", Date.now() - start, "Network error");
      }
    }

    // API: Supabase
    const dbStart = Date.now();
    try {
      const res = await fetch("/api/test-db");
      const data = await res.json();
      updateResult(PAGE_LIST.length, data.status === "connected" ? "PASS" : "FAIL", data.latency, data.message);
    } catch (err: any) {
      updateResult(PAGE_LIST.length, "FAIL", Date.now() - dbStart, err.message);
    }

    // API: Gemini
    const aiStart = Date.now();
    try {
      const res = await fetch("/api/test-ai");
      const data = await res.json();
      updateResult(PAGE_LIST.length + 1, data.status === "connected" ? "PASS" : "FAIL", data.latency, data.message);
    } catch (err: any) {
      updateResult(PAGE_LIST.length + 1, "FAIL", Date.now() - aiStart, err.message);
    }

    setIsRunning(false);
  };

  const updateResult = (index: number, status: "PASS" | "FAIL", latency: number, message?: string) => {
    setResults(prev => prev.map((r, i) => i === index ? { ...r, status, latency, message } : r));
  };

  useEffect(() => {
    runTests();
    const interval = setInterval(runTests, 5 * 60 * 60 * 1000); // 5 hours auto-refresh
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 space-y-10" id="test-dashboard">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-primary font-display flex items-center gap-3">
            <Activity className="w-8 h-8 text-accent" /> System Diagnostics
          </h1>
          <p className="text-slate-500 font-medium mt-1">Real-time health verification for CivicPulse infrastructure.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={runTests} 
            disabled={isRunning}
            className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} /> Run All Tests
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {results.map((res, idx) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={res.name}
              className={`p-6 rounded-[32px] border bg-white shadow-sm transition-all ${
                res.status === "PASS" ? "border-success/20 ring-4 ring-success/5" : 
                res.status === "FAIL" ? "border-accent/20 ring-4 ring-accent/5" : 
                "border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-slate-50 text-slate-400">
                  {res.type === "SMOKE" ? <Globe className="w-5 h-5" /> : 
                   res.name.includes("DB") ? <Database className="w-5 h-5" /> : <Brain className="w-5 h-5" />}
                </div>
                <StatusBadge status={res.status} />
              </div>
              
              <h3 className="font-bold text-primary truncate">{res.name}</h3>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Latency</span>
                <span className={`text-[10px] font-bold ${res.latency && res.latency > 500 ? 'text-warning' : 'text-slate-400'}`}>
                  {res.latency ? `${res.latency}ms` : '---'}
                </span>
              </div>
              {res.message && (
                <p className="mt-3 text-[10px] text-accent font-medium bg-accent/5 p-2 rounded-lg leading-relaxed">
                  {res.message}
                </p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-8 rounded-[40px] bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-bold">Automated Polling</h4>
            <p className="text-xs text-slate-400">Next health check in ~5 hours</p>
          </div>
        </div>
        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
           <motion.div 
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 18000, repeat: Infinity, ease: "linear" }}
            className="bg-accent h-full shadow-[0_0_20px_rgba(244,63,94,0.5)]"
           />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "PENDING" | "PASS" | "FAIL" }) {
  if (status === "PENDING") {
    return (
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-widest">
        <RefreshCw className="w-3 h-3 animate-spin" /> Pending
      </div>
    );
  }
  if (status === "PASS") {
    return (
      <div className="flex items-center gap-2 px-3 py-1 bg-success/10 text-success rounded-full text-[10px] font-black uppercase tracking-widest">
        <CheckCircle2 className="w-3 h-3" /> Healthy
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent rounded-full text-[10px] font-black uppercase tracking-widest">
      <XCircle className="w-3 h-3" /> Error
    </div>
  );
}
