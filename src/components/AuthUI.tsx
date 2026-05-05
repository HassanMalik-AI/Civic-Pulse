import React from "react";
import { motion } from "motion/react";
import { Check, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

interface SuccessStateProps {
  title: string;
  message: string;
}

export function SuccessState({ title, message }: SuccessStateProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-12 rounded-[40px] shadow-2xl border border-border-color text-center"
    >
      <div className="flex justify-center mb-8">
        <div className="w-24 h-24 rounded-full border-4 border-success-green flex items-center justify-center relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
            className="w-16 h-16 bg-success-green rounded-full flex items-center justify-center text-white"
          >
            <Check className="w-10 h-10 stroke-[4px]" />
          </motion.div>
          {/* Animated SVG Circle Draw */}
          <svg className="absolute inset-0 w-24 h-24 -rotate-90">
            <motion.circle
              cx="48"
              cy="48"
              r="44"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="4"
              className="text-success-green"
              initial={{ strokeDasharray: "0 280" }}
              animate={{ strokeDasharray: "280 280" }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          </svg>
        </div>
      </div>

      <h2 className="text-3xl font-black text-navy font-display mb-4">{title}</h2>
      <p className="text-gray-text font-medium leading-relaxed mb-10">{message}</p>

      <Link 
        to="/"
        className="inline-flex items-center gap-2 px-10 py-4 bg-navy text-white rounded-xl font-bold uppercase tracking-widest hover:bg-navy/90 transition-all active:scale-95 shadow-xl shadow-navy/20"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Home
      </Link>
    </motion.div>
  );
}

export function PasswordStrengthBar({ password }: { password: string }) {
  if (!password) return null;

  const getStrength = (p: string) => {
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const strength = getStrength(password);
  const colors = ["bg-error-red", "bg-warning", "bg-yellow-400", "bg-success-green"];
  const width = ["w-1/4", "w-1/2", "w-3/4", "w-full"];
  const labels = ["Weak", "Fair", "Good", "Strong"];

  return (
    <div className="mt-2 space-y-1.5 px-1">
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          className={`h-full ${colors[strength - 1] || "bg-error-red"}`}
          initial={{ width: "0%" }}
          animate={{ width: width[strength - 1] || "25%" }}
        />
      </div>
      <div className="flex justify-between items-center">
        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Password Strength</span>
        <span className={`text-[9px] font-black uppercase tracking-widest ${strength >= 3 ? "text-success-green" : "text-error-red"}`}>
          {labels[strength - 1] || "Weak"}
        </span>
      </div>
    </div>
  );
}
