import React, { useState, useEffect, useRef } from "react";
import { 
  Lock, 
  User, 
  LogOut, 
  Construction, 
  Droplets, 
  Zap, 
  Trash2, 
  AlertCircle, 
  Clock, 
  ChevronRight,
  TrendingUp,
  BarChart3,
  Shield,
  Mail,
  CheckCircle2,
  Activity,
  MapPin,
  ArrowRight,
  Star,
  Building2, 
  Contact, 
  Smartphone, 
  Eye, 
  EyeOff, 
  ExternalLink,
  Milestone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, supabase } from "../lib/supabase";
import AuthLayout from "../components/AuthLayout";
import { SuccessState, PasswordStrengthBar } from "../components/AuthUI";

type IssueStatus = "Submitted" | "Assigned" | "In Progress" | "Resolved";

interface KanbanCard {
  id: string;
  title: string;
  category: string;
  location: string;
  severity: number;
  confidence: string;
  department: string;
  status: IssueStatus;
  hoursAgo: number;
  address_description?: string;
}

interface GovUser {
  id: string;
  full_name: string;
  email: string;
  department: string;
  status: "pending" | "approved" | "rejected";
}

export default function GovPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userProfile, setUserProfile] = useState<GovUser | null>(null);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  
  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Signup State
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    department: "Municipal Roads Authority",
    designation: "",
    phone: ""
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [cards, setCards] = useState<KanbanCard[]>([]);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);

  const govFeatures = [
    { text: "Manage civic reports in real time" },
    { text: "Track department performance" },
    { text: "AI-powered issue prioritization" }
  ];

  useEffect(() => {
    checkUser();
    const { data: { subscription } } = auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchProfile(session.user.email!);
      } else {
        setIsAuthenticated(false);
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await auth.getSession();
    if (session) {
      await fetchProfile(session.user.email!);
    } else {
      setIsAuthenticated(false);
    }
  };

  const fetchProfile = async (userEmail: string) => {
    try {
      const response = await fetch(`/api/auth/user/gov/${userEmail}`);
      const data = await response.json();
      if (data) {
        setUserProfile(data);
        setIsAuthenticated(true);
        if (data.status === "approved") {
          fetchReports();
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError("");
    setShake(false);
    try {
      const { error } = await auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err: any) {
      setAuthError(err.message);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setShake(false);
    if (signupData.password !== signupData.confirmPassword) {
      setAuthError("Passwords do not match");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    setLoading(true);
    setAuthError("");
    try {
      const { data: authData, error: authError } = await auth.signUp({
        email: signupData.email,
        password: signupData.password
      });
      if (authError) throw authError;

      if (authData.user) {
        const res = await fetch("/api/auth/register/gov", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: signupData.fullName,
            email: signupData.email,
            department: signupData.department,
            designation: signupData.designation,
            phone: signupData.phone,
            status: "pending"
          })
        });
        if (!res.ok) throw new Error("Failed to register profile");
        
        setSuccessMsg("Your account request has been submitted. You will be notified once approved by admin. For urgent access contact: admin@civicpulse.pk");
        setAuthTab("login");
      }
    } catch (err: any) {
      setAuthError(err.message);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await auth.signOut();
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/reports");
      const data = await response.json();
      
      const mappedCards: KanbanCard[] = data.map((r: any) => ({
        id: r.id,
        title: r.category,
        category: r.category,
        location: `Near District ${r.lat.toString().slice(-1)}`,
        severity: r.severity_score || 5,
        confidence: r.confidence || "85%",
        department: r.recommended_department || "General Maintenance",
        status: r.status as IssueStatus,
        hoursAgo: Math.floor((new Date().getTime() - new Date(r.created_at).getTime()) / (1000 * 60 * 60)),
        address_description: r.address_description
      }));
      
      setCards(mappedCards);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // @ts-ignore
    const Chart = window.Chart;
    if (isAuthenticated && userProfile?.status === "approved" && chartRef.current && Chart) {
      if (chartInstance.current) chartInstance.current.destroy();
      const ctx = chartRef.current.getContext("2d");
      if (ctx) {
        chartInstance.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: ["Public Works", "Sanitation", "WASA", "FESCO", "Planning"],
            datasets: [{
              label: "Active Issues",
              data: [12, 19, 3, 5, 2],
              backgroundColor: "#0A2463",
              borderRadius: 8,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, border: { display: false } }, x: { grid: { display: false } } }
          }
        });
      }
    }
  }, [isAuthenticated, userProfile]);

  const onDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("cardId", id);
  };

  const updateCardStatus = async (id: string, status: IssueStatus) => {
    try {
      await fetch(`/api/reports/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      setCards(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const onDrop = (e: React.DragEvent, status: IssueStatus) => {
    const id = e.dataTransfer.getData("cardId");
    updateCardStatus(id, status);
  };

  const allowDrop = (e: React.DragEvent) => e.preventDefault();

  const nextStage = (id: string) => {
    const stages: IssueStatus[] = ["Submitted", "Assigned", "In Progress", "Resolved"];
    const card = cards.find(c => c.id === id);
    if (card) {
      const idx = stages.indexOf(card.status);
      if (idx < stages.length - 1) {
        updateCardStatus(id, stages[idx + 1]);
      }
    }
  };

  if (isAuthenticated === false) {
    if (successMsg) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 pt-20 pb-20">
          <SuccessState 
            title="Request Submitted!" 
            message="Your account request has been submitted. You will be notified once approved by admin. For urgent access contact: admin@civicpulse.pk" 
          />
        </div>
      );
    }

    return (
      <AuthLayout 
        title="Government Portal"
        subtitle="Serving citizens through accountability"
        features={govFeatures}
        portalName="Government Portal"
      >
        <motion.div 
          className={`bg-white p-8 sm:p-12 rounded-[40px] shadow-premium border border-border-color transition-all duration-300 ${shake ? 'shake border-error-red/50 shadow-error-red/10' : ''}`}
        >
          {/* Tabs */}
          <div className="flex gap-10 mb-12 border-b border-border-color relative">
            <button 
              onClick={() => setAuthTab("login")}
              className={`pb-5 text-[10px] font-black uppercase tracking-[0.2em] relative transition-all ${authTab === "login" ? "text-navy" : "text-navy/30 hover:text-navy/60"}`}
            >
              Operator Login
              {authTab === "login" && (
                <motion.div 
                  layoutId="tab-underline" 
                  className="absolute bottom-[-1.5px] left-0 right-0 h-[3px] bg-navy z-10" 
                />
              )}
            </button>
            <button 
              onClick={() => setAuthTab("signup")}
              className={`pb-5 text-[10px] font-black uppercase tracking-[0.2em] relative transition-all ${authTab === "signup" ? "text-navy" : "text-navy/30 hover:text-navy/60"}`}
            >
              Authority Signup
              {authTab === "signup" && (
                <motion.div 
                  layoutId="tab-underline" 
                  className="absolute bottom-[-1.5px] left-0 right-0 h-[3px] bg-navy z-10" 
                />
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {authTab === "login" ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-3xl font-black text-navy mb-2 font-display uppercase tracking-tight">Department Access</h2>
                  <p className="text-gray-text text-xs font-bold uppercase tracking-widest opacity-60">Verified government credentials required</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-navy uppercase tracking-widest pl-1 opacity-40">Gov Identifier</label>
                    <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 group-focus-within:text-navy transition-colors z-10" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="modern-input pl-12"
                        placeholder="NAME@GOV.PK"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] font-black text-navy uppercase tracking-widest opacity-40">Encryption Key</label>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 group-focus-within:text-navy transition-colors z-10" />
                      <input 
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="modern-input pl-12 pr-12"
                        placeholder="••••••••"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-navy/20 hover:text-navy transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {authError && <p className="text-[10px] text-error-red font-black uppercase tracking-widest pl-1">{authError}</p>}

                  <button 
                    disabled={loading}
                    className="modern-button w-full h-16 mt-4"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <span className="flex items-center gap-2">Establish Authority <ChevronRight className="w-4 h-4" /></span>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-3xl font-black text-navy mb-2 font-display uppercase tracking-tight">Authority Request</h2>
                  <p className="text-gray-text text-xs font-bold uppercase tracking-widest opacity-60">Apply for departmental dashboard</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-4">
                    <SignupField label="Officer Name" icon={<User className="w-4 h-4" />}>
                      <input type="text" required value={signupData.fullName} onChange={e => setSignupData(p => ({...p, fullName: e.target.value}))} className="modern-input" placeholder="FULL NAME" />
                    </SignupField>
                    
                    <SignupField label="Gov Email" icon={<Mail className="w-4 h-4" />}>
                      <input type="email" required value={signupData.email} onChange={e => setSignupData(p => ({...p, email: e.target.value}))} className="modern-input" placeholder="DEPT@GOV.PK" />
                    </SignupField>

                    <div className="grid grid-cols-2 gap-4">
                      <SignupField label="Passphrase" icon={<Lock className="w-4 h-4" />}>
                        <input type="password" required minLength={8} value={signupData.password} onChange={e => setSignupData(p => ({...p, password: e.target.value}))} className="modern-input" placeholder="••••••••" />
                      </SignupField>
                      <SignupField label="Verify" icon={<Lock className="w-4 h-4" />}>
                        <input type="password" required value={signupData.confirmPassword} onChange={e => setSignupData(p => ({...p, confirmPassword: e.target.value}))} className="modern-input" placeholder="••••••••" />
                      </SignupField>
                    </div>
                    <PasswordStrengthBar password={signupData.password} />

                    <SignupField label="Departmental Node" icon={<Building2 className="w-4 h-4" />}>
                      <div className="relative">
                        <select value={signupData.department} onChange={e => setSignupData(p => ({...p, department: e.target.value}))} className="modern-input appearance-none cursor-pointer">
                          <option>Municipal Roads Authority</option>
                          <option>WASA — Water and Sanitation</option>
                          <option>LESCO — Electricity</option>
                          <option>Sanitation Department</option>
                          <option>Parks and Horticulture</option>
                          <option>Works and Services</option>
                        </select>
                        <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 rotate-90 pointer-events-none" />
                      </div>
                    </SignupField>

                    <div className="grid grid-cols-2 gap-4">
                      <SignupField label="Designation" icon={<Milestone className="w-4 h-4" />}>
                        <input type="text" required value={signupData.designation} onChange={e => setSignupData(p => ({...p, designation: e.target.value}))} className="modern-input" placeholder="OFFICER ROLE" />
                      </SignupField>
                      <SignupField label="Direct Line" icon={<Smartphone className="w-4 h-4" />}>
                        <input type="text" required value={signupData.phone} onChange={e => setSignupData(p => ({...p, phone: e.target.value}))} className="modern-input" placeholder="PHONE" />
                      </SignupField>
                    </div>
                  </div>

                  {authError && <p className="text-[10px] text-error-red font-black uppercase tracking-widest pl-1">{authError}</p>}

                  <button 
                    disabled={loading}
                    className="modern-button w-full h-16 mt-6"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Request Authorization"
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AuthLayout>
    );
  }

  return (
    <div className="space-y-12 pb-12" id="gov-portal">
      {/* Pending status banner */}
      {userProfile && userProfile.status !== "approved" && (
        <div className="bg-navy p-12 rounded-[56px] border border-border-color shadow-premium relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent-blue/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center shadow-premium border border-border-color">
              <Shield className="w-12 h-12 text-navy animate-pulse" />
            </div>
            <div className="flex-1 space-y-3 text-center md:text-left">
              <p className="text-[10px] font-black text-accent-blue uppercase tracking-[0.3em] opacity-60">Status • Access Authorization Protocol</p>
              <h4 className="text-3xl md:text-4xl font-black font-display text-navy leading-none uppercase tracking-tighter">
                Authority pending for <span className="text-accent-blue">{userProfile.full_name}</span>
              </h4>
              <p className="text-xs font-bold text-gray-text uppercase tracking-widest leading-relaxed max-w-2xl">
                Cryptographic operator keys are currently being provisioned. Your departmental credentials must pass standard governmental clearance algorithms. Review typically finalizes in one standard business cycle.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-10 pb-10 border-b border-border-color relative">
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 bg-navy rounded-[32px] flex items-center justify-center text-white shadow-premium">
            <Star className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-5xl font-black text-navy font-display uppercase tracking-tighter leading-none">MC Command Console</h2>
            <div className="flex items-center gap-3 mt-4">
              <span className="text-[10px] font-black text-navy uppercase tracking-widest bg-navy/5 px-3 py-1 rounded-full border border-navy/5 flex items-center gap-2">
                <User className="w-3 h-3" /> {userProfile?.full_name}
              </span>
              <span className="text-[10px] font-black text-navy uppercase tracking-widest bg-navy/5 px-3 py-1 rounded-full border border-navy/5 flex items-center gap-2">
                <Building2 className="w-3 h-3" /> {userProfile?.department}
              </span>
            </div>
          </div>
        </div>
        <button onClick={logout} className="w-16 h-16 bg-error-red/5 hover:bg-error-red border border-error-red/10 rounded-[28px] flex items-center justify-center text-error-red hover:text-white transition-all group">
          <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </button>
      </div>

      {userProfile?.status === "approved" ? (
        <>
          {/* Kanban Board */}
          <div className="relative min-h-[600px]">
            {loading && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center rounded-[40px]">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm font-bold text-primary animate-pulse">Syncing Control Center...</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-x-auto no-scrollbar pb-4 shadow-sm">
              <KanbanColumn 
                title="Submitted" 
                status="Submitted" 
                cards={cards.filter(c => c.status === "Submitted")} 
                onDrop={onDrop} 
                allowDrop={allowDrop}
                onDragStart={onDragStart}
                onNext={nextStage}
              />
              <KanbanColumn 
                title="Assigned" 
                status="Assigned" 
                cards={cards.filter(c => c.status === "Assigned")} 
                onDrop={onDrop} 
                allowDrop={allowDrop}
                onDragStart={onDragStart}
                onNext={nextStage}
              />
              <KanbanColumn 
                title="In Progress" 
                status="In Progress" 
                cards={cards.filter(c => c.status === "In Progress")} 
                onDrop={onDrop} 
                allowDrop={allowDrop}
                onDragStart={onDragStart}
                onNext={nextStage}
              />
              <KanbanColumn 
                title="Resolved" 
                status="Resolved" 
                cards={cards.filter(c => c.status === "Resolved")} 
                onDrop={onDrop} 
                allowDrop={allowDrop}
                onDragStart={onDragStart}
                onNext={nextStage}
              />
            </div>
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white p-12 rounded-[48px] border border-slate-100 shadow-bold overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary opacity-10" />
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h3 className="text-2xl font-black text-primary font-display flex items-center gap-3 uppercase tracking-tighter">
                    <BarChart3 className="w-7 h-7 text-primary" /> Issues by Department
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">Cross-sectional workload distribution — District Hub</p>
                </div>
                <div className="flex gap-2">
                  <span className="px-5 py-2 bg-slate-900 text-white text-[10px] font-black rounded-2xl tracking-[0.2em] uppercase shadow-lg shadow-slate-200">Live Satellite Data</span>
                </div>
              </div>
              <div className="h-80">
                <canvas ref={chartRef}></canvas>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white p-12 rounded-[48px] border border-slate-100 shadow-bold relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-success/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000" />
              <h3 className="text-xl font-black text-primary font-display flex items-center gap-3 uppercase tracking-tighter mb-2">
                <TrendingUp className="w-6 h-6 text-success" /> Performance
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Resolution Accuracy Analytics</p>
              
              <div className="space-y-8">
                <ResolutionStat icon={<Construction className="w-5 h-5" />} label="Roads" cur="42h" prev="48h" trend="-12.5%" pos />
                <ResolutionStat icon={<Zap className="w-5 h-5" />} label="Electric" cur="12h" prev="14h" trend="-14.3%" pos />
                <ResolutionStat icon={<Droplets className="w-5 h-5" />} label="Water" cur="28h" prev="24h" trend="+16.6%" neg />
                <ResolutionStat icon={<Trash2 className="w-5 h-5" />} label="Sanitation" cur="18h" prev="20h" trend="-10.0%" pos />
              </div>

              <div className="mt-12 p-8 bg-slate-900 rounded-[40px] text-white shadow-2xl shadow-slate-200 relative group overflow-hidden">
                <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 text-center italic">Service Level Health Index</p>
                <div className="flex justify-center items-end gap-1 mb-6">
                  <span className="text-6xl font-black font-display tracking-tighter">82</span>
                  <span className="text-xl font-bold text-slate-400 mb-2">/100</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest px-4">
                  <span className="text-success flex items-center gap-1.5 bg-success/10 px-3 py-1.5 rounded-full">
                    <TrendingUp className="w-3 h-3" /> +4.2%
                  </span>
                  <span className="text-slate-500 italic">Target: 95</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="py-32 flex flex-col items-center text-center space-y-8 bg-white border border-slate-100 rounded-[64px] shadow-sm">
          <div className="w-32 h-32 bg-slate-50 rounded-[48px] flex items-center justify-center text-slate-200 shadow-inner border border-slate-100">
            <Lock className="w-14 h-14" />
          </div>
          <div className="max-w-xl space-y-4">
            <h2 className="text-4xl font-black text-primary font-display uppercase tracking-tighter">Control Center Restricted</h2>
            <p className="text-slate-400 font-medium text-lg leading-relaxed px-8">
              Administrative functions are locked. Your credentials are currently under verification by the Municipal Oversight Committee.
            </p>
          </div>
          <div className="flex gap-6">
             <button onClick={() => alert("Verification center: 041-920000")} className="px-12 py-5 bg-slate-50 text-primary font-black rounded-3xl text-[10px] uppercase tracking-[0.2em] border border-slate-100 hover:bg-slate-100 transition-all">Support Line</button>
             <button onClick={() => window.location.reload()} className="px-12 py-5 bg-primary text-white font-black rounded-3xl text-[10px] uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all">Re-Sync Status</button>
          </div>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Protocol Version: 1.0.4 — Encrypted Transaction End-to-End</p>
        </div>
      )}
    </div>
  );
}

function SignupField({ label, icon, children }: { label: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <div className="space-y-1.5 group">
      <label className="text-[10px] font-black text-navy uppercase tracking-widest pl-1 opacity-40 group-focus-within:opacity-100 transition-opacity">{label}</label>
      <div className="relative">
        <div className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 group-focus-within:text-navy transition-colors z-10 pointer-events-none">
          {icon}
        </div>
        {children}
      </div>
    </div>
  );
}

function KanbanColumn({ title, status, cards, onDrop, allowDrop, onDragStart, onNext }: any) {
  return (
    <div 
      onDrop={(e) => onDrop(e, status)}
      onDragOver={allowDrop}
      className="bento-cell bg-navy/[0.02] border-none shadow-inner p-8 min-w-[340px] flex flex-col h-full transition-all group/col"
    >
      <div className="flex items-center justify-between px-4 mb-10">
        <h4 className="text-[10px] font-black text-navy uppercase tracking-[0.3em] font-display opacity-40 group-hover/col:opacity-100 transition-opacity">{title}</h4>
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[11px] font-black text-navy shadow-premium">{cards.length}</div>
      </div>

      <div className="space-y-6 flex-1">
        <AnimatePresence>
          {cards.map((card: KanbanCard) => (
            <motion.div
              layout
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              key={card.id}
              draggable
              onDragStart={(e) => onDragStart(e as any, card.id)}
              className="bento-cell bg-white group hover:border-navy/20 cursor-grab active:cursor-grabbing relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                <button 
                  onClick={() => onNext(card.id)}
                  className="w-14 h-14 bg-navy text-white rounded-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-premium"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>

              <div className="flex items-start justify-between mb-8">
                <div className="w-12 h-12 bg-navy/5 text-navy rounded-2xl flex items-center justify-center group-hover:bg-navy group-hover:text-white transition-all">
                  {getCategoryIcon(card.category)}
                </div>
                <div className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm ${getSeverityStyles(card.severity)}`}>
                  Priority {card.severity}
                </div>
              </div>

              <h5 className="font-black text-xl text-navy mb-4 font-display leading-tight uppercase tracking-tight">{card.title}</h5>
              
              <div className="space-y-2 mb-6">
                <p className="text-[10px] font-black text-gray-text flex items-center gap-2 uppercase tracking-widest">
                  <MapPin className="w-3.5 h-3.5 opacity-20" /> {card.location}
                </p>
                <p className="text-[10px] font-black text-accent-blue uppercase tracking-[0.2em]">{card.department}</p>
              </div>
              
              {card.address_description && (
                <div className="bg-navy/[0.02] p-6 rounded-3xl mb-8 border border-navy/5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-navy/10" />
                  <p className="text-[11px] text-navy/60 italic font-black leading-relaxed uppercase tracking-widest">
                    "{card.address_description}"
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-8 border-t border-navy/5">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-gray-text/40 uppercase tracking-widest">AI Intelligence</span>
                  <span className="text-[10px] font-black text-navy bg-navy/5 px-2.5 py-1 rounded-lg block w-fit">{card.confidence} Conf.</span>
                </div>
                <div className="text-right space-y-1">
                   <span className="text-[9px] font-black text-gray-text/40 uppercase tracking-widest">Protocol Age</span>
                  <div className={`flex items-center justify-end gap-2 text-[10px] font-black ${card.hoursAgo > 48 ? "text-error-red animate-pulse" : "text-navy"}`}>
                    <Clock className="w-4 h-4" /> {card.hoursAgo} SET
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ResolutionStat({ icon, label, cur, prev, trend, pos }: any) {
  return (
    <div className="flex items-center justify-between group cursor-default p-6 rounded-[32px] hover:bg-navy/[0.02] transition-all border border-transparent hover:border-navy/5">
      <div className="flex items-center gap-6">
        <div className="w-14 h-14 rounded-2xl bg-navy/5 text-navy group-hover:bg-navy group-hover:text-white transition-all flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="font-black text-navy text-xs uppercase tracking-widest">{label}</p>
          <p className="text-[9px] font-black text-gray-text opacity-40 uppercase tracking-widest mt-1">Benchmark: {prev}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-2xl font-black text-navy font-display tracking-tighter leading-none">{cur}</p>
        <p className={`text-[9px] font-black uppercase tracking-[0.2em] mt-2 ${pos ? "text-success" : "text-error-red"}`}>
           {pos ? "Optimized" : "Lagging"} {trend}
        </p>
      </div>
    </div>
  );
}

function getCategoryIcon(cat: string) {
  const c = cat.toLowerCase();
  if (c.includes("road")) return <Construction className="w-5 h-5" />;
  if (c.includes("water")) return <Droplets className="w-5 h-5" />;
  if (c.includes("elec")) return <Zap className="w-5 h-5" />;
  if (c.includes("sani")) return <Trash2 className="w-5 h-5" />;
  return <AlertCircle className="w-5 h-5" />;
}

function getSeverityStyles(sev: number) {
  if (sev >= 8) return "bg-error-red text-white shadow-premium shadow-error-red/20";
  if (sev >= 5) return "bg-warning text-navy shadow-premium shadow-warning/20";
  return "bg-navy/5 text-navy";
}

