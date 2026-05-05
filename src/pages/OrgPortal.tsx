import React, { useState, useEffect } from "react";
import { 
  Building, 
  Plus, 
  Calendar, 
  Clock, 
  Users, 
  Trash2, 
  Mail, 
  LogOut,
  Target,
  BarChart3,
  Award,
  CheckCircle2,
  X,
  FileDown,
  Lock,
  Eye,
  EyeOff,
  User,
  Smartphone,
  MapPin,
  Building2,
  FileText,
  BadgeCheck,
  Smartphone as Phone,
  Globe,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth } from "../lib/supabase";
import AuthLayout from "../components/AuthLayout";
import { SuccessState, PasswordStrengthBar } from "../components/AuthUI";

interface Opportunity {
  id: string;
  org_name: string;
  title: string;
  category: string;
  description: string;
  location: string;
  date: string;
  time: string;
  total_spots: number;
  filled_spots: number;
  skills_required: string[];
  impact_points: number;
  contact_email: string;
  status: string;
}

interface OrgUser {
  id: string;
  org_name: string;
  email: string;
  status: "pending" | "approved" | "rejected";
}

const SKILL_OPTIONS = ["Photography", "Walking", "Driving", "Computer Skills", "Physical Labor", "Communication", "Medical", "Other"];
const CATEGORY_OPTIONS = ["Survey", "Cleanup", "Awareness", "Monitoring", "Tree Plantation", "Other"];

export default function OrgPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userProfile, setUserProfile] = useState<OrgUser | null>(null);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  
  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Signup State
  const [signupData, setSignupData] = useState({
    orgName: "",
    contactPerson: "",
    email: "",
    password: "",
    confirmPassword: "",
    orgType: "NGO / Non-Profit",
    city: "Faisalabad",
    registrationNumber: "",
    phone: "",
    description: ""
  });

  const [loading, setLoading] = useState(false);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    org_name: "",
    title: "",
    category: "Survey",
    description: "",
    location: "",
    date: "",
    time: "",
    total_spots: 10,
    skills_required: [] as string[],
    impact_points: 100,
    contact_email: ""
  });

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
      const response = await fetch(`/api/auth/user/org/${userEmail}`);
      const data = await response.json();
      if (data) {
        setUserProfile(data);
        setIsAuthenticated(true);
        if (data.status === "approved") {
          fetchOrgOpportunities(data.org_name);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);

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
        const res = await fetch("/api/auth/register/org", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            org_name: signupData.orgName,
            contact_person: signupData.contactPerson,
            email: signupData.email,
            phone: signupData.phone,
            org_type: signupData.orgType,
            city: signupData.city,
            registration_number: signupData.registrationNumber,
            description: signupData.description,
            status: "pending"
          })
        });
        if (!res.ok) throw new Error("Failed to register profile");
        
        setSuccessMsg(`Registration submitted successfully! Our team will verify your organization within 24 hours. You will receive an email confirmation at ${signupData.email}`);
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

  const handleLogout = async () => {
    await auth.signOut();
  };

  const fetchOrgOpportunities = async (orgName: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/opportunities/org/${orgName}`);
      const data = await response.json();
      setOpportunities(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || userProfile.status !== "approved") return;
    setLoading(true);
    try {
      const response = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          org_name: userProfile.org_name,
          filled_spots: 0,
          status: "Active"
        })
      });
      if (response.ok) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        setFormData(prev => ({
          ...prev,
          title: "",
          description: "",
          location: "",
          date: "",
          time: "",
          total_spots: 10,
          skills_required: [],
          impact_points: 100,
          contact_email: ""
        }));
        fetchOrgOpportunities(userProfile.org_name);
      }
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this opportunity?")) return;
    try {
      await fetch(`/api/opportunities/${id}`, { method: "DELETE" });
      if (userProfile) fetchOrgOpportunities(userProfile.org_name);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const toggleSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills_required: prev.skills_required.includes(skill)
        ? prev.skills_required.filter(s => s !== skill)
        : [...prev.skills_required, skill]
    }));
  };

  const orgFeatures = [
    { text: "Post volunteering opportunities" },
    { text: "Manage your volunteers" },
    { text: "Track community impact" }
  ];

  if (isAuthenticated === false) {
    if (successMsg) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 pt-20 pb-20">
          <SuccessState 
            title="Registration Received!" 
            message="Your organization registration has been submitted. Our team will verify your details within 24 hours. Check your email for further instructions." 
          />
        </div>
      );
    }

    return (
      <AuthLayout 
        title="Organization Portal"
        subtitle="Empowering communities together"
        features={orgFeatures}
        portalName="Organization Portal"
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
              Secure Login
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
              NGO Registration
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
                  <h2 className="text-3xl font-black text-navy mb-2 font-display uppercase tracking-tight">Organization Access</h2>
                  <p className="text-gray-text text-xs font-bold uppercase tracking-widest opacity-60">Verified NGO credentials required</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-navy uppercase tracking-widest pl-1 opacity-40">Identifier</label>
                    <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 group-focus-within:text-navy transition-colors z-10" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="modern-input pl-12"
                        placeholder="OFFICIAL EMAIL"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] font-black text-navy uppercase tracking-widest opacity-40">Secret Key</label>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 group-focus-within:text-navy transition-colors z-10" />
                      <input 
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="modern-input pl-12 pr-12"
                        placeholder="PASSPHRASE"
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
                      <span className="flex items-center gap-2">Initialize Session <ChevronRight className="w-4 h-4" /></span>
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
                  <h2 className="text-3xl font-black text-navy mb-2 font-display uppercase tracking-tight">NGO Onboarding</h2>
                  <p className="text-gray-text text-xs font-bold uppercase tracking-widest opacity-60">Apply for digital accreditation</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-4">
                    <SignupField label="Registration Name" icon={<Building2 className="w-4 h-4" />}>
                      <input type="text" required value={signupData.orgName} onChange={e => setSignupData(p => ({...p, orgName: e.target.value}))} className="modern-input" placeholder="OFFICIAL ORG NAME" />
                    </SignupField>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <SignupField label="Point of Contact" icon={<User className="w-4 h-4" />}>
                        <input type="text" required value={signupData.contactPerson} onChange={e => setSignupData(p => ({...p, contactPerson: e.target.value}))} className="modern-input" placeholder="PERSON NAME" />
                      </SignupField>
                      <SignupField label="Communication" icon={<Phone className="w-4 h-4" />}>
                        <input type="text" required value={signupData.phone} onChange={e => setSignupData(p => ({...p, phone: e.target.value}))} className="modern-input" placeholder="MOBILE NO" />
                      </SignupField>
                    </div>

                    <SignupField label="Primary Node Email" icon={<Mail className="w-4 h-4" />}>
                      <input type="email" required value={signupData.email} onChange={e => setSignupData(p => ({...p, email: e.target.value}))} className="modern-input" placeholder="OFFICIAL@NGO.PK" />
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

                    <div className="grid grid-cols-2 gap-4">
                      <SignupField label="Org Classification" icon={<Building className="w-4 h-4" />}>
                        <select value={signupData.orgType} onChange={e => setSignupData(p => ({...p, orgType: e.target.value}))} className="modern-input appearance-none cursor-pointer">
                          <option>NGO / Non-Profit</option>
                          <option>Community Group</option>
                          <option>Company CSR</option>
                          <option>Education</option>
                        </select>
                      </SignupField>
                      <SignupField label="Jurisdiction" icon={<MapPin className="w-4 h-4" />}>
                        <input type="text" required value={signupData.city} onChange={e => setSignupData(p => ({...p, city: e.target.value}))} className="modern-input" />
                      </SignupField>
                    </div>

                    <SignupField label="Accreditation ID" icon={<BadgeCheck className="w-4 h-4" />}>
                      <input type="text" value={signupData.registrationNumber} onChange={e => setSignupData(p => ({...p, registrationNumber: e.target.value}))} className="modern-input" placeholder="GOVT REG ID" />
                    </SignupField>

                    <SignupField label="Mission Statement" icon={<FileText className="w-4 h-4" />} isTop>
                      <textarea 
                        value={signupData.description} 
                        onChange={e => setSignupData(p => ({...p, description: e.target.value}))} 
                        className="modern-input min-h-[100px] py-4" 
                        placeholder="BRIEF MISSION OVERVIEW..."
                      />
                    </SignupField>
                  </div>

                  {authError && <p className="text-[10px] text-error-red font-black uppercase tracking-widest pl-1">{authError}</p>}

                  <button 
                    disabled={loading}
                    className="modern-button w-full h-16 mt-6"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Establish Registry"
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <style>{`
          .auth-input-org {
            @apply w-full pl-12 h-12 bg-white border-[1.5px] border-border-color rounded-[10px] focus:border-navy focus:ring-4 focus:ring-navy/5 outline-none font-bold text-sm transition-all;
          }
          .signup-field-container { @apply relative space-y-1.5; }
          .signup-icon { @apply absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-navy transition-colors z-10 pointer-events-none; }
          .auth-textarea-org {
            @apply w-full pl-12 p-3.5 bg-white border-[1.5px] border-border-color rounded-[10px] focus:border-navy focus:ring-4 focus:ring-navy/5 outline-none font-bold text-sm transition-all min-h-[80px] resize-none;
          }
          .signup-icon-top { @apply absolute left-4 top-4 w-4 h-4 text-slate-300 group-focus-within:text-navy transition-colors z-10 pointer-events-none; }
        `}</style>
      </AuthLayout>
    );
  }

  const stats = {
    totalPosts: opportunities.length,
    totalEngaged: opportunities.reduce((acc, curr) => acc + curr.filled_spots, 0),
    totalImpact: opportunities.reduce((acc, curr) => acc + (curr.filled_spots * curr.impact_points), 0)
  };

  return (
    <div className="space-y-12 pb-20 p-4 sm:p-8" id="org-portal">
      {/* Pending status banner */}
      {userProfile && userProfile.status !== "approved" && (
        <div className="bg-navy p-12 rounded-[56px] border border-border-color shadow-premium relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent-blue/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center shadow-premium border border-border-color">
              <Building className="w-12 h-12 text-navy animate-pulse" />
            </div>
            <div className="flex-1 space-y-3 text-center md:text-left">
              <p className="text-[10px] font-black text-accent-blue uppercase tracking-[0.3em] opacity-60">Status • Account Review Stage</p>
              <h4 className="text-3xl md:text-4xl font-black font-display text-navy leading-none uppercase tracking-tighter">
                Accreditation pending for <span className="text-accent-blue">{userProfile.org_name}</span>
              </h4>
              <p className="text-xs font-bold text-gray-text uppercase tracking-widest leading-relaxed max-w-2xl">
                Global broadcasting capabilities are currently restricted. Our verification committee is processing your authority request. Verification typically stabilizes within 24 standard operating hours.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-10 pb-10 border-b border-border-color">
        <div className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-navy rounded-[32px] flex items-center justify-center text-white shadow-premium">
              <Building2 className="w-10 h-10" />
            </div>
            <div>
               <div className="flex items-center gap-4">
                <h1 className="text-5xl font-black text-navy font-display tracking-tighter uppercase leading-none">{userProfile?.org_name || "Nexus Portal"}</h1>
                {userProfile?.status === "approved" && (
                  <span className="px-5 py-1.5 bg-success-green/10 text-success-green text-[9px] font-black uppercase tracking-[0.2em] border border-success-green/20 rounded-full flex items-center gap-2">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified Entity
                  </span>
                )}
              </div>
              <p className="text-gray-text font-black text-[10px] uppercase tracking-widest mt-3 flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-success-green" /> Organization Network Node • Faisalabad
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-xl font-black text-navy uppercase tracking-tighter">{userProfile?.org_name}</p>
            <p className="text-[10px] text-gray-text font-black uppercase tracking-widest opacity-40">System Operator</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-16 h-16 bg-error-red/5 hover:bg-error-red border border-error-red/10 rounded-[28px] flex items-center justify-center text-error-red hover:text-white transition-all group"
          >
            <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>
      </header>

      {userProfile?.status === "approved" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          {/* Post Form */}
          <div className="xl:col-span-4">
            <section className="bg-white p-10 rounded-[56px] border border-border-color shadow-premium relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent-blue/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <h2 className="text-3xl font-black text-navy font-display flex items-center gap-4 mb-10 uppercase tracking-tighter">
                <Plus className="w-8 h-8 text-accent-blue" /> Initiate Mission
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <FormField label="Opportunity Designation" required>
                  <input 
                    type="text" 
                    required
                    value={formData.title}
                    onChange={e => setFormData(p => ({...p, title: e.target.value}))}
                    className="modern-input" 
                    placeholder="E.G. CLUSTER CLEANUP" 
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Sector" required>
                    <div className="relative">
                      <select 
                        value={formData.category}
                        onChange={e => setFormData(p => ({...p, category: e.target.value}))}
                        className="modern-input appearance-none cursor-pointer"
                      >
                        {CATEGORY_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                      <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20 rotate-90 pointer-events-none" />
                    </div>
                  </FormField>
                  <FormField label="Impact Credit" required>
                    <input 
                      type="number" 
                      required
                      value={formData.impact_points}
                      onChange={e => setFormData(p => ({...p, impact_points: parseInt(e.target.value)}))}
                      className="modern-input" 
                      placeholder="100" 
                    />
                  </FormField>
                </div>

                <FormField label="Objective Overview" required>
                  <div className="relative">
                    <textarea 
                      required
                      maxLength={300}
                      value={formData.description}
                      onChange={e => setFormData(p => ({...p, description: e.target.value}))}
                      className="modern-input min-h-[140px] py-4 resize-none leading-relaxed" 
                      placeholder="DEFINE CORE MISSION PARAMETERS..."
                    />
                    <span className="absolute bottom-4 right-6 text-[9px] font-black text-navy/20 uppercase">
                      {formData.description.length} / 300
                    </span>
                  </div>
                </FormField>

                <FormField label="Deployment Hub" required>
                  <input 
                    type="text" 
                    required
                    value={formData.location}
                    onChange={e => setFormData(p => ({...p, location: e.target.value}))}
                    className="modern-input" 
                    placeholder="LOCALE LOCATION" 
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Launch Date" required>
                    <input 
                      type="date" 
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={formData.date}
                      onChange={e => setFormData(p => ({...p, date: e.target.value}))}
                      className="modern-input text-xs" 
                    />
                  </FormField>
                  <FormField label="Launch Time" required>
                    <input 
                      type="time" 
                      required
                      value={formData.time}
                      onChange={e => setFormData(p => ({...p, time: e.target.value}))}
                      className="modern-input text-xs" 
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Personnel Limit" required>
                    <input 
                      type="number" 
                      required
                      min={1}
                      max={500}
                      value={formData.total_spots}
                      onChange={e => setFormData(p => ({...p, total_spots: parseInt(e.target.value)}))}
                      className="modern-input" 
                    />
                  </FormField>
                  <FormField label="Node Support" required>
                    <input 
                      type="email" 
                      required
                      value={formData.contact_email}
                      onChange={e => setFormData(p => ({...p, contact_email: e.target.value}))}
                      className="modern-input" 
                      placeholder="SUPPORT@ORG.PK" 
                    />
                  </FormField>
                </div>

                <FormField label="Skillset Prerequisites">
                  <div className="grid grid-cols-2 gap-3 bg-navy/[0.02] p-6 rounded-[32px] border border-border-color shadow-inner">
                    {SKILL_OPTIONS.map(skill => (
                      <label key={skill} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="checkbox" 
                            checked={formData.skills_required.includes(skill)}
                            onChange={() => toggleSkill(skill)}
                            className="w-5 h-5 rounded-lg border-2 border-border-color text-navy focus:ring-navy/5 cursor-pointer appearance-none checked:bg-navy checked:border-navy transition-all"
                          />
                          {formData.skills_required.includes(skill) && <CheckCircle2 className="absolute w-3 h-3 text-white pointer-events-none" />}
                        </div>
                        <span className="text-[10px] font-black text-navy/40 group-hover:text-navy uppercase tracking-widest transition-all">{skill}</span>
                      </label>
                    ))}
                  </div>
                </FormField>

                <button 
                  type="submit"
                  disabled={loading}
                  className="modern-button w-full h-16 mt-6"
                >
                  {loading ? "TRANSMITTING..." : "Broadcast Opportunity"}
                </button>
              </form>
            </section>
          </div>

          {/* List and Analytics */}
          <div className="xl:col-span-8 space-y-10">
            {/* Analytics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <StatCard icon={<Building className="w-6 h-6" />} label="Drives Active" value={stats.totalPosts} color="bg-primary" />
              <StatCard icon={<Users className="w-6 h-6" />} label="Avg Engaged" value={stats.totalEngaged} color="bg-warning" />
              <StatCard icon={<Award className="w-6 h-6" />} label="Impact Score" value={stats.totalImpact} color="bg-success" />
            </div>

            {/* Table */}
            <div className="bg-white rounded-[56px] border border-border-color shadow-premium overflow-hidden">
              <div className="p-10 border-b border-border-color flex items-center justify-between bg-navy/[0.02]">
                <div className="flex items-center gap-6">
                   <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-premium border border-border-color">
                      <Target className="w-7 h-7 text-accent-blue" />
                   </div>
                   <h2 className="text-3xl font-black text-navy font-display uppercase tracking-tighter">Engagement Console</h2>
                </div>
                <div className="flex items-center gap-3 px-6 py-3 bg-navy text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] shadow-premium">
                  <BarChart3 className="w-4 h-4" /> Real-Time Telemetry
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-navy/[0.01]">
                      <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Designation</th>
                      <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Deployment</th>
                      <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Personnel Load</th>
                      <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">State</th>
                      <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em] text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-color">
                    {opportunities.map(opp => (
                      <tr key={opp.id} className="hover:bg-navy/[0.01] transition-all group">
                        <td className="px-10 py-8">
                          <div className="space-y-1">
                            <p className="font-black text-navy text-lg tracking-tighter uppercase font-display">{opp.title}</p>
                            <span className="px-3 py-1 bg-navy/5 text-navy text-[9px] font-black uppercase tracking-widest border border-navy/5 rounded-full inline-block">
                              {opp.category}
                            </span>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-navy"><Calendar className="w-3.5 h-3.5 opacity-20" /> {opp.date}</p>
                            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-text"><Clock className="w-3.5 h-3.5 opacity-20" /> {opp.time}</p>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <div className="w-44 space-y-2.5">
                            <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                              <span className="text-gray-text">Reserved</span>
                              <span className="text-navy">{opp.filled_spots} / {opp.total_spots}</span>
                            </div>
                            <div className="h-2 bg-navy/5 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-navy transition-all duration-1000" 
                                style={{ width: `${(opp.filled_spots / opp.total_spots) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                            opp.filled_spots >= opp.total_spots ? 'bg-error-red/10 text-error-red border-error-red/20' : 'bg-success-green/10 text-success-green border-success-green/20'
                          }`}>
                            {opp.filled_spots >= opp.total_spots ? 'Full' : 'Active'}
                          </span>
                        </td>
                        <td className="px-10 py-8">
                          <div className="flex items-center justify-center gap-4">
                            <button 
                              onClick={() => setShowApplicantsModal(opp.title)}
                              className="w-11 h-11 bg-slate-50 text-slate-400 hover:bg-primary hover:text-white rounded-2xl transition-all flex items-center justify-center shadow-sm border border-slate-100"
                              title="View Resource Pool"
                            >
                              <Users className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => handleDelete(opp.id)}
                              className="w-11 h-11 bg-slate-50 text-slate-400 hover:bg-accent hover:text-white rounded-2xl transition-all flex items-center justify-center shadow-sm border border-slate-100"
                              title="Archive Opportunity"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {opportunities.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-8 py-32 text-center">
                          <div className="flex flex-col items-center gap-6">
                            <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center text-slate-200 shadow-inner border border-slate-100">
                              <Target className="w-12 h-12" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-black text-slate-300 uppercase tracking-widest">No Active Missions Broadcasted</p>
                              <p className="text-[11px] text-slate-300 italic">Initiate a post on the left console to engage community</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-40 flex flex-col items-center text-center space-y-10 bg-white border border-slate-100 rounded-[80px] shadow-sm">
           <div className="w-40 h-40 bg-slate-50 rounded-[56px] flex items-center justify-center text-slate-200 shadow-inner border border-slate-100">
            <Lock className="w-20 h-20" />
          </div>
          <div className="max-w-2xl space-y-4 px-10">
            <h2 className="text-5xl font-black text-primary font-display uppercase tracking-tighter">Mission Restricted</h2>
            <p className="text-slate-400 font-medium text-xl leading-relaxed">
              Your organization's profile is currently undergoing a standard compliance review. Once verified, your console will unlock global broadcast capabilities.
            </p>
          </div>
          <div className="flex gap-8">
             <button onClick={() => alert("Organization Support: 041-920001")} className="px-14 py-6 bg-slate-50 text-primary font-black rounded-3xl text-[11px] uppercase tracking-[0.2em] border border-slate-200 hover:scale-105 transition-all">Support Wing</button>
             <button onClick={() => window.location.reload()} className="px-14 py-6 bg-primary text-white font-black rounded-3xl text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all">Synchronize Review Status</button>
          </div>
        </div>
      )}

      {/* Applicants Modal */}
      <AnimatePresence>
        {showApplicantsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 pb-24 sm:pb-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowApplicantsModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative bg-white w-full max-w-2xl rounded-[64px] shadow-3xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                <div className="space-y-1">
                  <h3 className="text-3xl font-black text-primary font-display uppercase tracking-tighter">Volunteer Pool</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{showApplicantsModal}</p>
                </div>
                <button 
                  onClick={() => setShowApplicantsModal(null)}
                  className="w-12 h-12 bg-white text-slate-400 hover:bg-accent/5 hover:text-accent rounded-2xl transition-all flex items-center justify-center shadow-sm border border-slate-100"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-6">
                 {[
                  { name: "Muhammad Ali", email: "m.ali@email.com", date: "2024-05-01" },
                  { name: "Sara Ahmed", email: "sara.a@email.com", date: "2024-05-02" },
                  { name: "Usman Raza", email: "usman.r@email.com", date: "2024-05-02" }
                 ].map((volunteer, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex items-center justify-between p-6 bg-slate-50/50 rounded-[32px] border border-slate-100 hover:bg-white hover:shadow-xl transition-all group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center font-black text-primary text-lg group-hover:scale-110 transition-transform">
                        {volunteer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-base font-black text-primary uppercase tracking-tighter">{volunteer.name}</p>
                        <p className="text-xs text-slate-400 font-medium italic">{volunteer.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-primary/30 uppercase tracking-[0.2em] mb-1">{volunteer.date}</p>
                      <span className="text-[10px] font-black text-success uppercase tracking-widest flex items-center justify-end gap-1.5 bg-success/5 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Deployed
                      </span>
                    </div>
                  </motion.div>
                 ))}
              </div>

              <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button className="flex items-center gap-3 px-10 py-5 bg-white border border-slate-200 text-primary rounded-[28px] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white hover:border-primary transition-all shadow-xl shadow-slate-100">
                  <FileDown className="w-5 h-5" /> Export Data Set
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .form-input-portal {
          @apply w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-bold text-primary placeholder:text-slate-200;
        }
        .org-signup-input {
          @apply w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary/5 outline-none text-[13px] font-bold placeholder:text-slate-200 transition-all;
        }
      `}</style>
    </div>
  );
}

function SignupField({ label, icon, children, isTop }: { label: string, icon: React.ReactNode, children: React.ReactNode, isTop?: boolean }) {
  return (
    <div className="space-y-1 group">
      <label className="text-[10px] font-black text-gray-text uppercase tracking-widest pl-1 group-focus-within:text-navy transition-colors">{label}</label>
      <div className="relative">
        <div className={isTop ? "signup-icon-top" : "signup-icon"}>
          {icon}
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, required, children }: { label: string, required?: boolean, children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">{label}</label>
        {required && <span className="text-[8px] font-black text-accent uppercase tracking-[0.3em]">* Reqd</span>}
      </div>
      {children}
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  return (
    <div className="p-10 rounded-[56px] bg-white border border-slate-100 shadow-sm hover:shadow-bold transition-all relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-5 -translate-y-12 translate-x-12 rounded-full group-hover:scale-150 transition-transform duration-700`} />
      <div className={`w-16 h-16 ${color} text-white rounded-[24px] flex items-center justify-center mb-6 shadow-2xl shadow-primary/10 border border-white/20`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{label}</p>
      <h4 className="text-5xl font-black text-primary font-display tracking-tighter">{value}</h4>
    </div>
  );
}
