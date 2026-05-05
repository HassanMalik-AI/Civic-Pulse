import React, { useState, useEffect } from "react";
import { 
  Award, 
  Target, 
  Medal, 
  Trophy, 
  MapPin, 
  Users, 
  ChevronRight, 
  Download,
  Search,
  CheckCircle2,
  Clock,
  Star,
  History,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";

interface Task {
  id: string;
  title: string;
  category: string;
  location: string;
  skills_required: string[];
  impact_points: number;
  total_spots: number;
  filled_spots: number;
  description: string;
  date: string;
  time: string;
}

interface MyTask {
  id: string;
  name: string;
  date: string;
  status: "Completed" | "Registered";
  points: number;
}

export default function VolunteerPage() {
  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(true);
  const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
  const [myTasks, setMyTasks] = useState<MyTask[]>([
    { id: "M0", name: "Urban Reforestation Drive", date: "2024-03-15", status: "Completed", points: 150 },
    { id: "M1", name: "Citizen Health Survey", date: "2024-03-20", status: "Registered", points: 50 },
  ]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/opportunities");
      const data = await res.json();
      setAvailableTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch opportunities:", err);
      setAvailableTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (task: Task) => {
    if (task.filled_spots >= task.total_spots) return;
    
    try {
      const res = await fetch(`/api/opportunities/${task.id}/join`, {
        method: "PATCH"
      });
      if (res.ok) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        setMyTasks(prev => [{
          id: `MT${prev.length + 1}`,
          name: task.title,
          date: new Date().toISOString().split('T')[0],
          status: "Registered",
          points: task.impact_points
        }, ...prev]);
        fetchTasks();
      }
    } catch (err) {
      console.error("Join error:", err);
    }
  };

  const generateCertificate = (taskName: string, date: string, points: number) => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    const vId = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    // Background colors
    doc.setFillColor(10, 36, 99); // Navy
    doc.rect(0, 0, 297, 210, "F");
    
    doc.setDrawColor(62, 146, 204); // Accent Blue
    doc.setLineWidth(5);
    doc.rect(10, 10, 277, 190);

    // Content
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(44);
    doc.text("CivicPulse", 148.5, 45, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("COMMUNITY EMPOWERMENT NETWORK", 148.5, 55, { align: "center" });

    doc.setFontSize(28);
    doc.text("Recognition of Civic Impact", 148.5, 85, { align: "center" });

    doc.setFontSize(16);
    doc.text("Presented to", 148.5, 105, { align: "center" });

    doc.setFontSize(36);
    doc.setTextColor(62, 146, 204);
    doc.text("Valued Citizen", 148.5, 125, { align: "center" });

    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text(`For outstanding contributions in:`, 148.5, 145, { align: "center" });
    
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text(taskName, 148.5, 155, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Completed on: ${date}    •    Impact Credits: ${points}`, 148.5, 175, { align: "center" });

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.setCharSpace(2);
    doc.text(`VERIFICATION ID: CP-${vId}`, 148.5, 190, { align: "center" });

    doc.save("CivicPulse_Official_Certificate.pdf");
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Header */}
      <section className="relative overflow-hidden group">
        <div className="absolute inset-0 bg-navy rounded-[40px] shadow-premium" />
        <div className="absolute inset-0 opacity-10 bg-mesh pointer-events-none" />
        
        <div className="relative z-10 p-10 md:p-16 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent-blue/20 rounded-full border border-accent-blue/20 text-accent-blue text-[10px] font-black uppercase tracking-widest"
            >
              <Trophy className="w-3.5 h-3.5" /> Community Force Network
            </motion.div>
            
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-black text-white leading-none font-display uppercase tracking-tighter">
                Lead the <br />
                <span className="text-accent-blue">Change.</span>
              </h1>
              <p className="text-blue-100/60 text-lg font-bold leading-relaxed max-w-xl italic">
                Empower your neighborhood through verified social initiatives. Track your footprint, earn recognition, and build a better Faisalabad.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <button className="modern-button bg-white text-navy h-14 px-8 rounded-2xl">
                Find Initiatives <ChevronRight className="w-4 h-4 ml-2" />
              </button>
              <button className="px-8 py-4 border-2 border-white/10 hover:border-white/30 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all">
                My Transcripts
              </button>
            </div>
          </div>

          <div className="hidden lg:block w-96 relative">
             <div className="absolute inset-0 bg-accent-blue/20 blur-[100px] rounded-full" />
             <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[48px] shadow-premium">
                <div className="space-y-6">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-success-green rounded-2xl flex items-center justify-center text-navy">
                         <Star className="w-6 h-6" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Active Level</p>
                         <h4 className="text-xl font-black text-white uppercase font-display">City Guardian</h4>
                      </div>
                   </div>
                   <div className="space-y-3">
                      <div className="flex justify-between text-[10px] font-black text-white/60 uppercase tracking-widest">
                         <span>Mastery Progression</span>
                         <span>840 / 1000 PTS</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                         <div className="h-full bg-success-green w-[84%]" />
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Stats Bento */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<History className="w-6 h-6" />} label="Service Count" value="12" subtext="Tasks Verified" />
        <StatCard icon={<Target className="w-6 h-6" />} label="Impact Score" value="840" subtext="Faisalabad Credits" />
        <StatCard icon={<ShieldCheck className="w-6 h-6" />} label="Valid Credentials" value="03" subtext="Earned Certificates" />
        <div className="bento-cell bg-navy text-white flex flex-col justify-between">
           <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <Award className="w-6 h-6 text-success-green" />
           </div>
           <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Elite Status</p>
              <h4 className="text-2xl font-black font-display uppercase leading-tight">Civic Vanguard</h4>
           </div>
        </div>
      </section>

      {/* Main Task Feed */}
      <section className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-6 border-b border-border-color">
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-navy font-display uppercase tracking-tighter">Live Initiatives</h2>
            <p className="text-gray-text font-bold text-xs uppercase tracking-widest flex items-center gap-3">
               <span className="w-2 h-2 rounded-full bg-error-red animate-pulse" /> Verified Open Deployment
            </p>
          </div>
          <div className="flex bg-navy/5 p-1.5 rounded-2xl border border-navy/10 overflow-x-auto no-scrollbar">
            {["All", "Cleanup", "Health", "Climate", "Awareness"].map(f => (
              <button key={f} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${f === 'All' ? 'bg-white text-navy shadow-bold' : 'text-navy/40 hover:text-navy'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 rounded-[40px] bg-navy/5 animate-pulse border border-navy/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {availableTasks.map((task) => (
              <TaskCard key={task.id} task={task} onJoin={() => { handleJoin(task); }} />
            ))}
            {availableTasks.length === 0 && (
              <div className="col-span-full py-40 text-center bg-navy/5 rounded-[48px] border-2 border-dashed border-navy/10">
                <Search className="w-12 h-12 text-navy/10 mx-auto mb-6" />
                <p className="text-xs font-black text-navy uppercase tracking-widest">No active deployments found at this node</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Transcript Table */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-navy text-white rounded-2xl flex items-center justify-center">
              <History className="w-6 h-6" />
           </div>
           <div>
              <h3 className="text-2xl font-black text-navy font-display uppercase tracking-tight">Deployment Transcript</h3>
              <p className="text-gray-text font-bold text-[10px] uppercase tracking-widest">Your verified service log history</p>
           </div>
        </div>

        <div className="bg-white rounded-[40px] border border-border-color shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-navy/[0.02] border-b border-border-color">
                  <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Initiative Code</th>
                  <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Timestamp</th>
                  <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Deployment State</th>
                  <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Credit</th>
                  <th className="px-10 py-6 text-[10px] font-black text-navy uppercase tracking-[0.2em]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color">
                {myTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-navy/[0.01] transition-colors group">
                    <td className="px-10 py-7">
                       <span className="text-sm font-black text-navy font-display truncate max-w-[240px] block">{task.name}</span>
                    </td>
                    <td className="px-10 py-7">
                       <span className="text-[10px] font-bold text-gray-text uppercase tracking-widest">{task.date}</span>
                    </td>
                    <td className="px-10 py-7">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-2 ${task.status === 'Completed' ? 'bg-success-green/10 text-success-green border border-success-green/20' : 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${task.status === 'Completed' ? 'bg-success-green' : 'bg-accent-blue shadow-[0_0_8px_rgba(62,146,204,0.6)]'}`} />
                        {task.status}
                      </span>
                    </td>
                    <td className="px-10 py-7">
                       <span className="text-sm font-black text-navy">+{task.points}</span>
                    </td>
                    <td className="px-10 py-7">
                      {task.status === "Completed" ? (
                        <button 
                          onClick={() => generateCertificate(task.name, task.date, task.points)}
                          className="flex items-center gap-3 text-navy font-black text-[10px] uppercase tracking-widest hover:text-accent-blue transition-all"
                        >
                          <Download className="w-4 h-4" /> Download Certificate
                        </button>
                      ) : (
                        <span className="text-gray-text/40 text-[9px] font-black uppercase tracking-widest italic">Node Verification Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 glass-card bg-navy/95 border-white/10 p-6 flex items-center gap-6 shadow-premium max-w-sm w-[90%]"
          >
            <div className="w-12 h-12 bg-success-green/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-6 h-6 text-success-green" />
            </div>
            <div>
              <p className="font-black text-white text-xs uppercase tracking-widest">Protocol Success</p>
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mt-1 leading-tight">Your identifier has been added to the initiative roster.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ icon, label, value, subtext }: any) {
  return (
    <div className="bento-cell bg-white group hover:border-navy/20">
      <div className="w-12 h-12 bg-navy/5 text-navy rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-text uppercase tracking-widest mb-1">{label}</p>
      <h4 className="text-4xl font-black text-navy font-display mb-1">{value}</h4>
      <p className="text-[10px] font-bold text-accent-blue/60 uppercase tracking-widest">{subtext}</p>
    </div>
  );
}

function TaskCard({ task, onJoin }: any) {
  const percentFilled = (task.filled_spots / task.total_spots) * 100;
  const isFull = task.filled_spots >= task.total_spots;

  return (
    <div className={`bento-cell bg-white hover:border-navy/20 group flex flex-col justify-between h-full ${isFull ? 'opacity-80' : ''}`}>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <span className="px-3 py-1 bg-navy/5 border border-navy/5 rounded-full text-[9px] font-black text-navy uppercase tracking-widest">
            {task.category}
          </span>
          <div className="flex items-center gap-1.5 text-accent-blue font-black">
            <Trophy className="w-4 h-4" />
            <span className="text-xs">+{task.impact_points}</span>
          </div>
        </div>

        <div>
           <h3 className="text-xl font-black text-navy leading-tight font-display uppercase tracking-tight group-hover:text-accent-blue transition-colors">
             {task.title}
           </h3>
           <p className="text-[10px] font-black text-gray-text flex items-center gap-2 uppercase tracking-widest mt-3">
             <MapPin className="w-3.5 h-3.5 text-navy/20" /> {task.location}
           </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {task.skills_required.map(skill => (
            <span key={skill} className="px-2 py-1 bg-navy/5 rounded-lg text-[8px] font-black text-navy/40 uppercase tracking-widest">
              {skill}
            </span>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-gray-text">Deploy Capacity</span>
            <span className={isFull ? "text-error-red" : "text-navy"}>{isFull ? "CLOSED" : `${task.total_spots - task.filled_spots} AVAILABLE`}</span>
          </div>
          <div className="w-full h-1.5 bg-navy/5 rounded-full overflow-hidden">
             <div 
               className={`h-full transition-all duration-1000 ${isFull ? 'bg-error-red' : 'bg-navy'}`} 
               style={{ width: `${percentFilled}%` }} 
             />
          </div>
        </div>
      </div>

      <button 
        onClick={onJoin}
        disabled={isFull}
        className={`modern-button w-full h-14 mt-8 ${
          isFull 
          ? 'bg-navy/5 text-navy/20 border-border-color cursor-not-allowed shadow-none' 
          : ''
        }`}
      >
        {isFull ? "Full Deployment" : "Initiative Join"} {!isFull && <ChevronRight className="w-4 h-4 ml-2" />}
      </button>
    </div>
  );
}
