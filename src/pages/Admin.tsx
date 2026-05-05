import React, { useState, useEffect } from "react";
import { 
  Shield, 
  Users, 
  Building, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  ArrowUpRight,
  ArrowRight,
  LogOut,
  Mail,
  Phone,
  Smartphone,
  MapPin,
  Calendar,
  Lock,
  Loader2,
  ChevronRight,
  User,
  Eye,
  EyeOff,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import AuthLayout from "../components/AuthLayout";

interface PendingUser {
  id: string;
  full_name?: string;
  org_name?: string;
  email: string;
  department?: string;
  org_type?: string;
  city?: string;
  phone?: string;
  created_at: string;
  status: string;
}

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<"gov" | "org">("gov");
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem("admin_logged_in");
    if (auth === "true") {
      setIsAuthenticated(true);
      fetchPendingUsers("gov");
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPendingUsers(activeTab);
    }
  }, [activeTab, isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setShake(false);
    if (loginData.username === "superadmin" && loginData.password === "civic_super_2024") {
      localStorage.setItem("admin_logged_in", "true");
      setIsAuthenticated(true);
    } else {
      setAuthError("Unauthorized Access Detected");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_logged_in");
    setIsAuthenticated(false);
  };

  const fetchPendingUsers = async (type: "gov" | "org") => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/pending/${type}`);
      const data = await response.json();
      setPendingUsers(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, email: string, status: "approved" | "rejected") => {
    setActionLoading(id);
    try {
      const response = await fetch(`/api/admin/status/${activeTab}/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, email })
      });
      if (response.ok) {
        setPendingUsers(prev => prev.filter(u => u.id !== id));
      }
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [shake, setShake] = useState(false);

  const adminFeatures = [
    { text: "Approve department accounts" },
    { text: "Verify organizations" },
    { text: "Monitor platform activity" }
  ];

  if (!isAuthenticated) {
    return (
      <AuthLayout 
        title="Admin Panel"
        subtitle="Platform administration"
        features={adminFeatures}
        portalName="Admin Panel"
      >
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-white p-8 sm:p-12 rounded-[40px] shadow-premium border border-border-color transition-all duration-300 ${shake ? 'shake border-error-red/50 shadow-error-red/10' : ''}`}
        >
          <div className="mb-10 text-center">
            <div className="w-20 h-20 bg-navy rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-premium group">
              <Shield className="w-10 h-10 group-hover:scale-110 transition-transform" />
            </div>
            <h2 className="text-4xl font-black text-navy mb-2 font-display uppercase tracking-tighter">Root Access</h2>
            <p className="text-gray-text text-[10px] font-black uppercase tracking-[0.2em]">Verified Operators Only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-navy uppercase tracking-widest pl-1">Superuser Identity</label>
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
                <input 
                   type="text" 
                   autoComplete="username"
                   value={loginData.username}
                   onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                   className="modern-input pl-12"
                   placeholder="USERNAME"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-navy uppercase tracking-widest pl-1">Security Key</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
                <input 
                   type={showPassword ? "text" : "password"}
                   autoComplete="current-password"
                   value={loginData.password}
                   onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                   className="modern-input pl-12 pr-12"
                   placeholder="PASSPHRASE"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-navy/30 hover:text-navy transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-error-red/5 border border-error-red/10 p-4 rounded-xl flex items-center gap-3 text-error-red"
              >
                <XCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-widest leading-tight">{authError}</p>
              </motion.div>
            )}

            <button className="modern-button w-full h-16 mt-8">
              Authorize Session <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </AuthLayout>
    );
  }

  return (
    <div className="space-y-12 pb-24">
      {/* Admin Header */}
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-10 pb-12 border-b border-border-color">
        <div className="space-y-4">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-navy rounded-[32px] flex items-center justify-center text-white shadow-premium group">
              <Shield className="w-10 h-10 group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <div className="flex items-center gap-4">
                 <h1 className="text-5xl font-black text-navy font-display tracking-tighter uppercase leading-none">Root Pulse</h1>
                 <span className="px-4 py-1.5 bg-navy text-white text-[9px] font-black uppercase tracking-[0.3em] rounded-full">Secure Node</span>
              </div>
              <p className="text-gray-text font-bold text-[10px] uppercase tracking-widest mt-3 flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-success-green animate-pulse" /> Unified Verification • Faisalabad Network
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:grid grid-cols-2 gap-4">
             <div className="px-8 py-5 bg-navy/5 rounded-3xl border border-navy/10">
                <p className="text-[10px] font-black text-navy/40 uppercase tracking-widest mb-1">Queue Size</p>
                <p className="text-2xl font-black text-navy">{pendingUsers.length}</p>
             </div>
             <div className="px-8 py-5 bg-navy/5 rounded-3xl border border-navy/10">
                <p className="text-[10px] font-black text-navy/40 uppercase tracking-widest mb-1">Node Load</p>
                <p className="text-2xl font-black text-success-green tracking-tighter uppercase">Clear</p>
             </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-16 h-16 bg-error-red/5 border border-error-red/10 flex items-center justify-center rounded-[24px] text-error-red hover:bg-error-red hover:text-white transition-all group"
          >
            <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>
      </header>

      {/* Tabs Controller */}
      <div className="flex flex-col lg:flex-row gap-10 items-start">
        <div className="w-full lg:w-96 shrink-0 space-y-6">
          <div className="bg-navy/5 p-4 rounded-[40px] border border-navy/10 shadow-sm space-y-2">
            <button 
              onClick={() => setActiveTab("gov")}
              className={`w-full flex items-center justify-between p-6 rounded-[32px] transition-all group ${activeTab === "gov" ? "bg-navy text-white shadow-bold" : "text-navy/40 hover:bg-white hover:text-navy"}`}
            >
              <div className="flex items-center gap-4">
                <Building className="w-5 h-5" />
                <span className="font-black text-[10px] uppercase tracking-widest">Department Panel</span>
              </div>
              {activeTab === "gov" && <ArrowUpRight className="w-4 h-4 opacity-50" />}
            </button>
            <button 
              onClick={() => setActiveTab("org")}
              className={`w-full flex items-center justify-between p-6 rounded-[32px] transition-all group ${activeTab === "org" ? "bg-navy text-white shadow-bold" : "text-navy/40 hover:bg-white hover:text-navy"}`}
            >
              <div className="flex items-center gap-4">
                <Users className="w-5 h-5" />
                <span className="font-black text-[10px] uppercase tracking-widest">NGO Verification</span>
              </div>
              {activeTab === "org" && <ArrowUpRight className="w-4 h-4 opacity-50" />}
            </button>
          </div>

          <div className="bg-navy p-10 rounded-[48px] text-white relative overflow-hidden group shadow-premium">
             <div className="absolute top-0 left-0 w-32 h-32 bg-accent-blue/20 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
             <Shield className="w-12 h-12 text-accent-blue mb-6" />
             <h3 className="text-xl font-black uppercase font-display tracking-tight mb-2">Protocol Warning</h3>
             <p className="text-white/40 text-[10px] font-black uppercase tracking-widest leading-relaxed">
               All validation actions are cryptographically signed and permanent. Proceed with authorized state changes only.
             </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-8 w-full">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 px-4 mb-4">
              <div className="space-y-2">
                 <h2 className="text-4xl font-black text-navy font-display uppercase tracking-tighter">Identity Queue</h2>
                 <p className="text-accent-blue font-black uppercase text-[10px] tracking-[0.3em]">{activeTab === "gov" ? "Government Authorization Control" : "NGO Civil Compliance Review"}</p>
              </div>
              <div className="relative group w-full sm:w-96">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-navy/20 group-focus-within:text-navy transition-colors" />
                <input 
                  type="text" 
                  placeholder="FILTER NODES..." 
                  className="modern-input pl-15"
                />
              </div>
           </div>

           {loading ? (
             <div className="py-48 flex flex-col items-center justify-center gap-8 bento-cell bg-navy/[0.02] border-none">
                <Loader2 className="w-16 h-16 text-navy animate-spin opacity-20" />
                <p className="text-[10px] font-black text-navy/30 uppercase tracking-[0.4em]">Querying Global Identity Matrix...</p>
             </div>
           ) : pendingUsers.length > 0 ? (
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                <AnimatePresence>
                  {pendingUsers.map((user, i) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                      key={user.id} 
                      className="bento-cell bg-white group border-border-color shadow-premium p-12 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-48 h-48 bg-navy/[0.02] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent-blue/5 transition-colors" />
                      
                      <div className="flex items-start justify-between mb-10">
                         <div className="flex items-center gap-6">
                            <div className="w-20 h-20 bg-navy text-white rounded-[28px] flex items-center justify-center font-black text-3xl shadow-premium group-hover:scale-105 transition-transform">
                              {(user.full_name || user.org_name || "U").charAt(0)}
                            </div>
                            <div>
                               <h3 className="text-3xl font-black text-navy uppercase tracking-tighter leading-none">{user.full_name || user.org_name}</h3>
                               <p className="text-[10px] text-accent-blue font-black uppercase tracking-[0.2em] mt-3 bg-accent-blue/5 px-3 py-1 rounded-full w-fit border border-accent-blue/10">{activeTab === "gov" ? user.department : user.org_type}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <span className="text-[10px] font-black text-navy/40 uppercase tracking-widest flex items-center justify-end gap-2 bg-navy/5 px-4 py-2 rounded-2xl border border-navy/5">
                              <Calendar className="w-4 h-4 opacity-30" /> {new Date(user.created_at).toLocaleDateString()}
                            </span>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                         <InfoItem icon={<Mail className="w-4 h-4" />} label="Digital Path" value={user.email} />
                         <InfoItem icon={<Phone className="w-4 h-4" />} label="Voice Comms" value={user.phone || "N/A"} />
                         {activeTab === "gov" ? (
                           <InfoItem icon={<Building className="w-4 h-4" />} label="Branch Node" value={user.department || "N/A"} />
                         ) : (
                           <InfoItem icon={<MapPin className="w-4 h-4" />} label="Deployment" value={user.city || "N/A"} />
                         )}
                         <InfoItem icon={<Shield className="w-4 h-4" />} label="Identity ID" value={user.id.slice(0, 8).toUpperCase()} />
                      </div>

                      <div className="flex gap-4">
                         <button 
                          disabled={actionLoading === user.id}
                          onClick={() => handleUpdateStatus(user.id, user.email, "approved")}
                          className="modern-button flex-1 h-16 shadow-premium"
                         >
                           {actionLoading === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />} Establish Access
                         </button>
                         <button 
                          disabled={actionLoading === user.id}
                          onClick={() => handleUpdateStatus(user.id, user.email, "rejected")}
                          className="w-16 h-16 bg-error-red/5 border border-error-red/10 text-error-red hover:bg-error-red hover:text-white rounded-[24px] flex items-center justify-center transition-all group"
                         >
                           <XCircle className="w-6 h-6" />
                         </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
           ) : (
             <div className="py-48 flex flex-col items-center justify-center gap-12 bento-cell bg-navy/[0.02] border-none shadow-inner">
                <div className="w-48 h-48 bg-white rounded-[56px] flex items-center justify-center text-navy shadow-premium border border-border-color">
                  <CheckCircle2 className="w-24 h-24 animate-pulse opacity-20" />
                </div>
                <div className="max-w-md text-center space-y-4">
                  <h3 className="text-4xl font-black text-navy font-display uppercase tracking-tighter">Queue Exhausted</h3>
                  <p className="text-navy/30 text-[10px] font-black leading-relaxed uppercase tracking-[0.4em]">Global identity matrix is synchronized with current reality.</p>
                </div>
                <button 
                  onClick={() => fetchPendingUsers(activeTab)}
                  className="modern-button h-16 px-16 shadow-premium"
                >
                  <ArrowRight className="w-5 h-5 rotate-90" /> Force Matrix Refresh
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="p-6 bg-navy/[0.02] rounded-[32px] border border-navy/5 group-hover:bg-white group-hover:border-navy/10 transition-all">
       <p className="text-[9px] font-black text-navy opacity-40 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
         {icon} {label}
       </p>
       <p className="text-sm font-black text-navy truncate tracking-tight uppercase">{value}</p>
    </div>
  );
}
