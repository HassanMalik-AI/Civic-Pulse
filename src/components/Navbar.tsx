import React, { useState, useRef, useEffect } from "react";
import { Shield, Menu, X, AlertTriangle, ChevronDown, Building2, Building, Activity } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const navLinks = [
    { name: "Report Issue", path: "/report" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "Volunteer", path: "/volunteer" },
  ];

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-xl border-b border-border-color" id="main-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" id="logo-link">
            <div className="w-11 h-11 bg-navy flex items-center justify-center rounded-xl shadow-2xl shadow-navy/20 group-hover:scale-105 transition-all duration-500 overflow-hidden relative">
              <Shield className="w-5 h-5 text-white relative z-10" />
              <div className="absolute inset-0 bg-accent-blue translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </div>
            <span className="text-2xl font-black tracking-tight text-navy font-display uppercase tracking-widest">Pulse</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${
                  location.pathname === link.path 
                    ? 'bg-navy/5 text-navy border border-navy/10' 
                    : 'text-gray-text hover:text-navy hover:bg-navy/5'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="h-4 w-[1.5px] bg-border-color mx-4" />

            {/* Portals Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 ${
                  ['/gov', '/org-portal', '/admin'].includes(location.pathname)
                    ? 'bg-navy/5 text-navy border border-navy/10' 
                    : 'text-gray-text hover:text-navy hover:bg-navy/5'
                }`}
              >
                Access Panels <ChevronDown className={`w-3 h-3 transition-transform duration-500 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-72 bg-white border border-border-color rounded-3xl shadow-[0_30px_60px_rgba(10,36,99,0.12)] overflow-hidden p-3"
                  >
                    <div className="px-4 py-2 mb-2">
                       <p className="text-[10px] font-black text-gray-text uppercase tracking-widest">Administrative Hub</p>
                    </div>
                    <PortalLink 
                      to="/gov" 
                      onClick={() => setIsDropdownOpen(false)}
                      icon={<Building2 className="w-4 h-4" />}
                      title="Gov Node"
                      subtitle="Departmental Control"
                    />
                    <PortalLink 
                      to="/org-portal" 
                      onClick={() => setIsDropdownOpen(false)}
                      icon={<Building className="w-4 h-4" />}
                      title="NGO Access"
                      subtitle="Community Initiatives"
                    />
                    <div className="mx-2 h-[1px] bg-border-color my-3"></div>
                    <PortalLink 
                      to="/admin" 
                      onClick={() => setIsDropdownOpen(false)}
                      icon={<Shield className="w-4 h-4" />}
                      title="Root Admin"
                      badge="Restricted"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={toggleMenu}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Status Indicator (Desktop) */}
          <div className="hidden lg:flex items-center gap-3 bg-accent/5 border border-accent/10 px-4 py-2 rounded-2xl" id="status-indicator">
            <div className="relative">
              <div className="w-2.5 h-2.5 bg-accent rounded-full"></div>
              <div className="absolute inset-0 w-2.5 h-2.5 bg-accent rounded-full animate-ping opacity-75"></div>
            </div>
            <span className="text-[10px] font-black text-accent uppercase tracking-[0.1em]">3 Network Alerts</span>
          </div>
        </div>
      </div>

      {/* Mobile Menu Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl z-[60] p-8 space-y-8 md:hidden"
          >
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-primary tracking-tight">Navigation</span>
              <button onClick={toggleMenu} className="p-2 rounded-full bg-slate-50">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link 
                  key={link.path}
                  to={link.path} 
                  onClick={toggleMenu}
                  className={`p-5 rounded-[20px] text-sm font-black uppercase tracking-[0.2em] transition-all ${
                    location.pathname === link.path 
                      ? 'bg-navy text-white shadow-2xl shadow-navy/20' 
                      : 'bg-navy/5 text-navy hover:bg-navy/10'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              
              <div className="pt-6 mt-2 border-t border-border-color space-y-3">
                <p className="px-4 text-[9px] font-black text-gray-text uppercase tracking-[0.2em]">Administrative Infrastructure</p>
                <Link 
                  to="/gov" 
                  onClick={toggleMenu}
                  className={`p-5 rounded-[20px] text-sm font-black uppercase tracking-[0.2em] transition-all flex items-center gap-4 ${
                    location.pathname === '/gov' 
                      ? 'bg-navy text-white shadow-2xl shadow-navy/20' 
                      : 'bg-navy/5 text-navy hover:bg-navy/10'
                  }`}
                >
                  <Building2 className="w-5 h-5" /> Gov Panel
                </Link>
                <Link 
                  to="/org-portal" 
                  onClick={toggleMenu}
                  className={`p-5 rounded-[20px] text-sm font-black uppercase tracking-[0.2em] transition-all flex items-center gap-4 ${
                    location.pathname === '/org-portal' 
                      ? 'bg-navy text-white shadow-2xl shadow-navy/20' 
                      : 'bg-navy/5 text-navy hover:bg-navy/10'
                  }`}
                >
                  <Building className="w-5 h-5" /> NGO Panel
                </Link>
                <Link 
                  to="/admin" 
                  onClick={toggleMenu}
                  className={`p-5 rounded-[20px] text-xs font-black uppercase tracking-[0.2em] transition-all flex items-center gap-4 ${
                    location.pathname === '/admin' 
                      ? 'bg-navy text-white' 
                      : 'bg-navy/5 text-navy/40 grayscale'
                  }`}
                >
                  <Shield className="w-5 h-5" /> Root Access
                </Link>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-100">
               <div className="flex items-center gap-3 p-4 bg-accent/5 rounded-2xl border border-accent/10">
                  <AlertTriangle className="w-5 h-5 text-accent" />
                  <p className="text-[10px] font-bold text-accent uppercase tracking-widest leading-relaxed">
                    Network Status: Moderate Load<br/>
                    <span className="text-[9px] opacity-60">Verified Operators Active</span>
                  </p>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {isOpen && <div className="fixed inset-0 bg-navy/20 backdrop-blur-sm z-[55] md:hidden" onClick={toggleMenu} />}
    </nav>
  );
}

function PortalLink({ to, onClick, icon, title, subtitle, badge }: { to: string, onClick: () => void, icon: React.ReactNode, title: string, subtitle?: string, badge?: string }) {
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className="flex items-center justify-between px-4 py-3 hover:bg-navy/5 rounded-2xl transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-navy/5 text-navy rounded-xl flex items-center justify-center group-hover:bg-navy group-hover:text-white transition-all duration-300">
          {icon}
        </div>
        <div>
          <p className="text-[11px] font-black text-navy uppercase tracking-widest">{title}</p>
          {subtitle && <p className="text-[9px] text-gray-text font-bold uppercase tracking-wider">{subtitle}</p>}
        </div>
      </div>
      {badge && (
        <span className="px-2 py-0.5 bg-accent-blue/10 text-accent-blue text-[8px] font-black uppercase tracking-widest rounded-full">{badge}</span>
      )}
    </Link>
  );
}
