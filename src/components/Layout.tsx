import React from "react";
import Navbar from "./Navbar";
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col font-sans relative" id="layout-root">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
        {children}
      </main>

      {/* Floating Emergency Button */}
      <Link to="/report" className="fixed bottom-8 right-8 z-[100]">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-3 px-6 py-4 bg-accent text-white rounded-3xl shadow-2xl shadow-accent/40 font-black text-sm uppercase tracking-widest outline-none border-none cursor-pointer"
        >
          <AlertCircle className="w-5 h-5 animate-pulse" /> Emergency Report
        </motion.button>
      </Link>

      <footer className="p-8 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] bg-background border-t border-slate-200" id="main-footer">
        <div className="flex flex-col gap-2">
          <div className="flex gap-6 mb-2 md:mb-0">
            <span className="hover:text-primary cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-primary cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-primary cursor-pointer transition-colors">API Access</span>
          </div>
          <p className="text-[9px] font-medium lowercase tracking-normal text-slate-400">Bridging citizens and government through intelligent technology.</p>
        </div>
        <div>© 2026 CivicPulse Unified Municipal Platform</div>
      </footer>
    </div>
  );
}
