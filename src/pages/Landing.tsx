import { motion, useScroll, useTransform } from "motion/react";
import { Camera, Brain, BarChart, ArrowRight, ShieldCheck, Cpu, Smartphone, MapPin, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import React, { useEffect, useState, useRef } from "react";

function CountUp({ end, suffix = "", prefix = "", color = "text-primary" }: { end: number, suffix?: string, prefix?: string, color?: string }) {
  const [count, setCount] = useState(0);
  const nodeRef = useRef(null);
  
  useEffect(() => {
    let startTime: number;
    const duration = 2000;
    
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [end]);

  return <span className={color}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-8 overflow-x-hidden bg-white" id="landing-container">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-navy/5 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-accent-blue/5 rounded-full blur-[100px] -z-10" />

      {/* Hero Section - Split Layout Inspiration */}
      <section className="relative min-h-[90vh] flex items-center pt-24 pb-20 px-4 sm:px-8 lg:px-12" id="hero">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 space-y-10"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-navy/5 rounded-full border border-navy/10">
              <span className="flex h-2 w-2 rounded-full bg-success-green animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-navy">Municipal Intelligence Hub v2.0</span>
            </div>
            
            <h1 className="text-7xl md:text-[5.5rem] font-black font-display tracking-tight leading-[0.9] text-navy">
              Empowering <br/>
              <span className="relative">
                Civic Action
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-accent-blue/20" viewBox="0 0 400 20" preserveAspectRatio="none">
                  <path d="M0 10 Q100 0 200 10 T400 10" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>
              <br/>with AI.
            </h1>
            
            <p className="text-xl text-gray-text max-w-xl leading-relaxed font-medium">
              CivicPulse bridges the gap between citizens and local government. 
              Our AI captures, prioritizes, and tracks municipal reports with zero friction.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 pt-4">
              <Link to="/report" className="px-10 py-5 bg-navy text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-navy/90 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-navy/20 flex items-center justify-center gap-4 group">
                Initiate Report <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/dashboard" className="px-10 py-5 bg-white border-2 border-navy text-navy font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-navy/5 active:scale-95 transition-all flex items-center justify-center">
                Explore Dashboard
              </Link>
            </div>

            <div className="pt-12 flex items-center gap-8 grayscale opacity-40">
              <span className="text-xs font-black uppercase tracking-widest text-navy">Trusted by</span>
              <div className="flex gap-8 items-center text-sm font-bold text-navy">
                <span>Faisalabad MC</span>
                <span>District Police</span>
                <span>PDMA Punjab</span>
              </div>
            </div>
          </motion.div>

          {/* Interactive Visual/Data Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative z-10 bg-white rounded-[48px] p-8 shadow-[0_40px_80px_rgba(10,36,99,0.08)] border border-border-color overflow-hidden group">
              {/* Fake Dashboard Snippet */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-navy rounded-xl flex items-center justify-center text-white">
                      <BarChart className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-navy uppercase">Live Pulse</h4>
                      <p className="text-[10px] font-bold text-gray-text tracking-widest uppercase">Real-time Activity</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-success-green/10 text-success-green rounded-full text-[10px] font-black uppercase tracking-widest">
                    Active
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="h-24 bg-navy/5 rounded-2xl relative overflow-hidden p-4">
                    <div className="flex items-end gap-1 h-full">
                      {[40, 70, 45, 90, 65, 80, 50, 100, 75, 95].map((h, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ delay: 0.5 + (i * 0.1), duration: 0.5 }}
                          className="flex-1 bg-navy/20 rounded-sm"
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-navy/5 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-text uppercase tracking-widest mb-1">Response Time</p>
                      <p className="text-xl font-black text-navy">12m <span className="text-[10px] text-success-green">↓ 4%</span></p>
                    </div>
                    <div className="p-4 bg-navy text-white rounded-2xl">
                      <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">Issue Solving</p>
                      <p className="text-xl font-black text-white">98.2%</p>
                    </div>
                  </div>
                </div>

                <div className="bg-bg-light rounded-2xl p-4 border border-border-color space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <p className="text-[10px] font-black text-navy uppercase tracking-wider">Critical Warning detected in Zone 7</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-accent-blue/10 rounded-full blur-[80px] -z-10" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-success-green/10 rounded-full blur-[60px] -z-10" />
          </motion.div>
        </div>
      </section>

      {/* Modern Bento Grid Features */}
      <section className="py-32 px-4 sm:px-8 lg:px-12" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-5xl font-black text-navy font-display leading-tight uppercase tracking-tight">The Future of <br/> Civic Engagement</h2>
              <p className="text-lg text-gray-text font-medium leading-relaxed">
                Leveraging machine learning and real-time data to create a synchronized platform for people, NGOs, and government bodies.
              </p>
            </div>
            <Link to="/test" className="group flex items-center gap-4 text-xs font-black uppercase tracking-[0.2em] text-navy border-b-2 border-navy pb-2">
              Explore Technology <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
            {/* Main Bento Item */}
            <div className="md:col-span-8 group relative bg-navy rounded-[40px] p-12 text-white overflow-hidden shadow-2xl shadow-navy/20 h-full flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-[60%] h-full bg-gradient-to-l from-accent-blue/20 to-transparent" />
              <div className="relative z-10 space-y-6">
                <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                  <Brain className="w-8 h-8 text-accent-blue" />
                </div>
                <h3 className="text-4xl font-black font-display uppercase tracking-tight">AI Predictive Maintenance</h3>
                <p className="max-w-md text-white/70 font-medium text-lg leading-relaxed">
                  Our neural networks analyze historical data to predict infrastructure failure 7 days in advance, allowing for preemptive repairs.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-12 relative z-10">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Accuracy</p>
                  <p className="text-2xl font-black">94.8%</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Proc. Latency</p>
                  <p className="text-2xl font-black">2.4ms</p>
                </div>
              </div>
            </div>

            {/* Side Bento items */}
            <div className="md:col-span-4 grid grid-rows-2 gap-6">
              <div className="bg-bg-light rounded-[40px] p-8 border border-border-color hover:border-navy transition-colors flex flex-col justify-between shadow-xl shadow-navy/5">
                <div className="w-12 h-12 bg-navy/5 rounded-xl flex items-center justify-center text-navy">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-navy uppercase font-display mb-2">Zero-Friction UI</h4>
                  <p className="text-sm font-medium text-gray-text leading-relaxed">Report issues in under 30 seconds with automatic GPS tagging.</p>
                </div>
              </div>
              <div className="bg-bg-light rounded-[40px] p-8 border border-border-color hover:border-navy transition-colors flex flex-col justify-between shadow-xl shadow-navy/5">
                <div className="w-12 h-12 bg-navy/5 rounded-xl flex items-center justify-center text-navy">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-navy uppercase font-display mb-2">Verified Impact</h4>
                  <p className="text-sm font-medium text-gray-text leading-relaxed">Real-time status updates and transparent resolution tracking.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer / CTA section */}
      <section className="py-32 bg-navy text-white text-center relative overflow-hidden" id="cta">
        <div className="absolute inset-0 animate-mesh opacity-20" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-12">
          <h2 className="text-5xl md:text-7xl font-black font-display uppercase tracking-tighter leading-[0.9]">
            Ready to Build <br/> a Smarter City?
          </h2>
          <p className="text-xl text-white/60 font-medium max-w-lg mx-auto">
            Join thousands of citizens making Faisalabad the model for 21st-century civic governance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to="/gov" className="w-full sm:w-auto px-12 py-5 bg-white text-navy font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-white/90 active:scale-95 transition-all">
              Department Portal
            </Link>
            <Link to="/org-portal" className="w-full sm:w-auto px-12 py-5 bg-transparent border-2 border-white/20 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-white/5 active:scale-95 transition-all">
              NGO / NGO Platform
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="p-10 bg-white rounded-3xl border border-slate-100 shadow-bold hover:shadow-2xl transition-all space-y-6"
    >
      <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-primary font-display">{title}</h3>
      <p className="text-slate-500 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

