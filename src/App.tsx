import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Report from "./pages/Report";
import Dashboard from "./pages/Dashboard";
import Volunteer from "./pages/Volunteer";
import Gov from "./pages/Gov";
import Test from "./pages/Test";
import OrgPortal from "./pages/OrgPortal";
import Admin from "./pages/Admin";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/report" element={<Report />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/volunteer" element={<Volunteer />} />
          <Route path="/gov" element={<Gov />} />
          <Route path="/org-portal" element={<OrgPortal />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/test" element={<Test />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </BrowserRouter>
  );
}
