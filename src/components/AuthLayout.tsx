import React from "react";
import { motion } from "motion/react";
import { Shield, Check } from "lucide-react";

interface Feature {
  text: string;
  icon?: React.ReactNode;
}

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  features: Feature[];
  children: React.ReactNode;
  portalName: string;
}

export default function AuthLayout({ title, subtitle, features, children, portalName }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-background font-sans">
      {/* Left Column - 40% */}
      <div className="hidden lg:flex w-[40%] bg-navy relative overflow-hidden flex-col p-16 text-white">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/20">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <span className="text-xl font-bold font-display tracking-tight uppercase tracking-widest text-white/90">CivicPulse</span>
          </div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-6xl font-black font-display mb-4 leading-tight">{title}</h1>
            <p className="text-xl text-accent-blue font-medium mb-12">{subtitle}</p>
          </motion.div>

          <div className="space-y-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="flex items-center gap-4 text-white/80"
              >
                <div className="w-6 h-6 flex items-center justify-center rounded-full bg-white/10 text-accent-blue">
                  <span className="text-sm">✦</span>
                </div>
                <span className="font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-auto relative z-10 pt-12">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Powered by CivicPulse AI</p>
            <div className="flex items-center gap-2">
              <span className="text-xl">🇵🇰</span>
              <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Serving Pakistan</span>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent-blue rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-white rounded-full blur-[120px]" />
        </div>
      </div>

      {/* Right Column - 60% */}
      <div className="w-full lg:w-[60%] flex flex-col items-center justify-center p-6 bg-background relative">
        {/* Mobile Header */}
        <div className="lg:hidden flex flex-col items-center mb-12">
          <div className="w-12 h-12 bg-navy rounded-xl flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black text-navy uppercase tracking-widest font-display">{portalName}</h2>
          <p className="text-gray-text text-sm font-medium">Integrated Command Center</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-[420px]"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
