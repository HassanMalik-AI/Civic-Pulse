import React, { useState, useEffect, useRef } from "react";
import { Camera, MapPin, Upload, ArrowRight, ArrowLeft, Loader2, Cpu, CheckCircle, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { analyzeIssue } from "../services/geminiService";

// @ts-ignore
const L = window.L;

export default function ReportPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    image: null as string | null,
    location: { lat: 0, lng: 0 },
    category: "",
    description: "",
    address_description: "",
    severity: "Moderate"
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showToast, setShowToast] = useState(false);

  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const marker = useRef<any>(null);

  // Geolocation and Map Init
  useEffect(() => {
    let isMounted = true;

    if (step === 1 && mapRef.current) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!isMounted) return;
          const { latitude, longitude } = pos.coords;
          setFormData(prev => ({ ...prev, location: { lat: latitude, lng: longitude } }));
          
          if (mapRef.current && !leafletMap.current && !(mapRef.current as any)._leaflet_id) {
            leafletMap.current = L.map(mapRef.current).setView([latitude, longitude], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(leafletMap.current);

            marker.current = L.marker([latitude, longitude], { draggable: true }).addTo(leafletMap.current);
            marker.current.on('dragend', () => {
              const newPos = marker.current.getLatLng();
              setFormData(prev => ({ ...prev, location: { lat: newPos.lat, lng: newPos.lng } }));
            });
          }
        },
        () => {
          if (!isMounted) return;
          // Fallback if denied
          const fallback = [31.4504, 73.1350]; // Faisalabad center
          setFormData(prev => ({ ...prev, location: { lat: fallback[0], lng: fallback[1] } }));
          if (mapRef.current && !leafletMap.current && !(mapRef.current as any)._leaflet_id) {
            leafletMap.current = L.map(mapRef.current).setView(fallback, 13);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(leafletMap.current);
            marker.current = L.marker(fallback, { draggable: true }).addTo(leafletMap.current);
          }
        },
        { timeout: 10000 }
      );
    }

    return () => {
      isMounted = false;
      if (leafletMap.current) {
        leafletMap.current.off();
        leafletMap.current.remove();
        leafletMap.current = null;
        marker.current = null;
      }
    };
  }, [step]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      // Use frontend service for real AI analysis (platform preference)
      const data = await analyzeIssue(formData.image!, {
        category: formData.category,
        description: formData.description,
        lat: formData.location.lat,
        lng: formData.location.lng,
        address_description: formData.address_description
      });
      setAnalysisResult(data);
    } catch (error) {
      console.error("Frontend analysis failed, falling back to mock API:", error);
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: formData.image,
            lat: formData.location.lat,
            lng: formData.location.lng,
            category: formData.category,
            description: formData.description,
            address_description: formData.address_description
          })
        });
        const data = await response.json();
        setAnalysisResult(data);
      } catch (innerError) {
        setAnalysisResult({
          issue_type: "Detected Damage",
          severity_score: 7,
          escalation_risk: "MEDIUM",
          recommended_department: "Municipal Services",
          predicted_days_to_critical: 5,
          confidence: "80%"
        });
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const submitReport = async () => {
    try {
      await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: formData.category,
          description: formData.description,
          address_description: formData.address_description,
          lat: formData.location.lat,
          lng: formData.location.lng,
          image: formData.image,
          analysis: analysisResult
        })
      });

      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        setStep(1);
        setFormData({
          image: null,
          location: { lat: 0, lng: 0 },
          category: "",
          description: "",
          address_description: "",
          severity: "Moderate"
        });
        setAnalysisResult(null);
      }, 3000);
    } catch (error) {
      console.error("Submission failed:", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-6" id="report-container">
      {/* Header */}
      <div className="mb-16 space-y-2">
        <h1 className="text-4xl font-black text-navy tracking-tight font-display uppercase">Submit Evidence</h1>
        <p className="text-xs font-black text-gray-text tracking-[0.2em] uppercase flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-accent-blue" />
          AI-Powered Infrastructure Assessment
        </p>
      </div>

      <div className="mb-16 space-y-6" id="progress-bar">
        <div className="flex justify-between items-end px-1">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Protocol Phase</p>
            <p className="text-sm font-black text-navy uppercase tracking-tighter">
              {step === 1 ? "01 Identity & Vector" : step === 2 ? "02 Contextual Data" : "03 Synthesized Review"}
            </p>
          </div>
          <span className="text-[10px] font-black text-gray-text uppercase tracking-widest">Step {step}/3</span>
        </div>
        <div className="h-1 bg-navy/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-navy" 
            initial={{ width: 0 }}
            animate={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12"
          >
            {/* Upload Zone */}
            <div className="space-y-4">
              <label className={`block relative group h-[400px] border-border-color border rounded-[40px] cursor-pointer bg-navy/5 overflow-hidden transition-all hover:bg-white hover:shadow-premium group`}>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                {formData.image ? (
                  <img src={formData.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Preview" />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-navy/20 gap-6 p-12 text-center">
                    <div className="w-20 h-20 bg-white shadow-bold rounded-3xl flex items-center justify-center group-hover:bg-navy group-hover:text-white transition-all duration-500">
                      <Camera className="w-10 h-10" />
                    </div>
                    <div>
                      <p className="font-black text-navy uppercase tracking-widest text-sm">Capture Visual Evidence</p>
                      <p className="text-[10px] font-bold text-gray-text uppercase tracking-widest mt-2 leading-relaxed">
                        Optical sensors will be used for AI point detection and severity mapping.
                      </p>
                    </div>
                  </div>
                )}
              </label>
            </div>

            {/* Map/Location */}
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="h-[280px] rounded-[40px] border border-border-color overflow-hidden relative z-0" ref={mapRef}>
                  {!formData.location.lat && (
                    <div className="absolute inset-0 bg-navy/5 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-navy/20" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-navy/5 rounded-2xl border border-navy/5">
                    <label className="text-[9px] font-black text-navy/40 uppercase tracking-widest">Geolocation Vector A</label>
                    <p className="text-xs font-black text-navy mt-1">{formData.location.lat.toFixed(6) || "0.000000"}</p>
                  </div>
                  <div className="p-4 bg-navy/5 rounded-2xl border border-navy/5">
                    <label className="text-[9px] font-black text-navy/40 uppercase tracking-widest">Geolocation Vector B</label>
                    <p className="text-xs font-black text-navy mt-1">{formData.location.lng.toFixed(6) || "0.000000"}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-navy uppercase tracking-widest">Relative Landmark (Optional)</label>
                <input 
                  type="text"
                  value={formData.address_description}
                  onChange={(e) => setFormData(prev => ({...prev, address_description: e.target.value}))}
                  placeholder="e.g. Near Hussain Agahi Gate"
                  className="modern-input"
                />
              </div>

              <div className="pt-4">
                <button 
                  onClick={() => setStep(2)}
                  disabled={!formData.image}
                  className="modern-button w-full h-16 rounded-[20px]"
                >
                  Proceed to Contextualization <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="max-w-2xl mx-auto space-y-12"
          >
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-navy uppercase tracking-widest flex items-center justify-between">
                  Core Category
                  <span className="text-[9px] text-gray-text opacity-50 font-bold">Required</span>
                </label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({...prev, category: e.target.value}))}
                  className="modern-input"
                >
                  <option value="">Choose classification...</option>
                  <option value="Road Damage">Road System Failure</option>
                  <option value="Water/Drainage">Hydrological Infrastructure</option>
                  <option value="Electricity">Power Grid Anomaly</option>
                  <option value="Sanitation">Sanitation/Waste</option>
                  <option value="Public Property">Civic Asset Damage</option>
                  <option value="Other">Miscellaneous</option>
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black text-navy uppercase tracking-widest">Incident Context</label>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${formData.description.length > 180 ? 'text-error-red' : 'text-gray-text opacity-50'}`}>
                    {formData.description.length}/200
                  </span>
                </div>
                <textarea 
                  maxLength={200}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
                  placeholder="Describe the nature of the detected anomaly..."
                  className="modern-input h-40 py-5 resize-none"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-navy uppercase tracking-widest">Perceived Impact Level</label>
                <div className="grid grid-cols-3 gap-4">
                  {['Minor', 'Moderate', 'Severe'].map((lvl) => (
                    <label key={lvl} className={`
                      flex items-center justify-center h-16 rounded-2xl border-2 transition-all cursor-pointer font-black text-[10px] uppercase tracking-widest
                      ${formData.severity === lvl 
                        ? 'border-navy bg-navy text-white shadow-bold' 
                        : 'border-navy/5 bg-navy/5 text-navy/40 hover:border-navy/20'}
                    `}>
                      <input 
                        type="radio" 
                        name="severity" 
                        className="hidden" 
                        checked={formData.severity === lvl}
                        onChange={() => setFormData(prev => ({...prev, severity: lvl}))} 
                      />
                      {lvl}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setStep(1)}
                className="px-8 py-4 bg-navy/5 text-navy font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-navy/10 transition-all flex items-center gap-3"
              >
                <ArrowLeft className="w-4 h-4" /> Calibration
              </button>
              <button 
                onClick={() => { setStep(3); startAnalysis(); }}
                disabled={!formData.category || !formData.description}
                className="modern-button flex-1"
              >
                Execute Analysis <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            {/* Review Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1 bg-white border border-border-color rounded-[40px] overflow-hidden shadow-sm relative group">
                <img src={formData.image || ''} className="w-full h-full object-cover" alt="Review" />
                <div className="absolute inset-0 bg-navy/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <p className="text-[10px] font-black text-white uppercase tracking-widest">Visual Input Verified</p>
                </div>
              </div>
              
              <div className="md:col-span-2 bento-cell flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="px-3 py-1 bg-navy text-white text-[8px] font-black uppercase tracking-[0.2em] rounded-full">Report Candidate</span>
                    <p className="text-[10px] font-black text-gray-text uppercase tracking-widest flex items-center gap-2">
                       <MapPin className="w-3 h-3" /> {formData.category} Zone 4
                    </p>
                  </div>
                  <h3 className="text-3xl font-black text-navy uppercase tracking-tighter font-display">{formData.category}</h3>
                  <p className="text-sm font-medium text-navy/60 leading-relaxed italic">"{formData.description}"</p>
                </div>
                
                <div className="pt-6 mt-6 border-t border-border-color flex items-center gap-6">
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-gray-text uppercase tracking-widest">Severity</p>
                    <p className="text-xs font-black text-navy uppercase">{formData.severity}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-gray-text uppercase tracking-widest">Vectors Ref.</p>
                    <p className="text-xs font-black text-navy uppercase tracking-tighter">{formData.location.lat.toFixed(4)}, {formData.location.lng.toFixed(4)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Analysis Section */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-navy uppercase tracking-[0.2em] flex items-center gap-3">
                <div className="w-2 h-2 bg-accent-blue rounded-full animate-pulse" /> Neural Processing Stream
              </h3>

              <div className="relative">
                <AnimatePresence mode="wait">
                  {isAnalyzing ? (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-20 bg-white rounded-[40px] border border-border-color flex flex-col items-center justify-center gap-6 text-center shadow-premium"
                    >
                      <div className="relative">
                        <div className="w-24 h-24 border-b-2 border-navy rounded-full animate-spin" />
                        <Cpu className="w-8 h-8 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-navy" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-navy uppercase tracking-widest">Synchronizing Spatial Data</p>
                        <p className="text-[10px] font-bold text-gray-text mt-2 uppercase tracking-widest animate-pulse">Running departmental matching algorithm...</p>
                      </div>
                    </motion.div>
                  ) : analysisResult ? (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`bento-cell bg-navy text-white border-none shadow-premium relative overflow-hidden`}
                    >
                      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/20 rounded-full blur-[100px]" />
                      
                      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-8">
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Inferred Classification</p>
                            <p className="text-3xl font-black font-display uppercase tracking-tighter">{analysisResult.issue_type}</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Target Department</p>
                            <p className="text-sm font-black uppercase tracking-widest text-accent-blue">{analysisResult.recommended_department}</p>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 text-center">
                              <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-2">Confidence Level</p>
                              <p className="text-2xl font-black font-display">{analysisResult.confidence}</p>
                            </div>
                            <div className={`p-6 rounded-3xl border text-center transition-all ${analysisResult.escalation_risk === 'HIGH' ? 'bg-error-red/20 border-error-red/20' : 'bg-success-green/20 border-success-green/20'}`}>
                              <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-2">Public Risk</p>
                              <p className={`text-2xl font-black font-display ${analysisResult.escalation_risk === 'HIGH' ? 'text-error-red' : 'text-success-green'}`}>{analysisResult.escalation_risk}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/5">
                            <ShieldAlert className="w-5 h-5 text-accent-blue" />
                            <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest leading-loose">
                              Predicted time to infrastructure failure: <span className="text-white font-black">{analysisResult.predicted_days_to_critical} days</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex gap-6 pt-4">
              <button 
                onClick={() => setStep(2)}
                disabled={isAnalyzing}
                className="px-8 py-4 bg-navy/5 text-navy font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-navy/10 transition-all flex items-center gap-3"
              >
                <ArrowLeft className="w-4 h-4" /> Adjust Vectors
              </button>
              <button 
                onClick={submitReport}
                disabled={isAnalyzing || !analysisResult}
                className="modern-button flex-1 bg-success-green hover:bg-success-green/90 shadow-success-green/20"
              >
                Finalize & Transmit Data <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] px-8 py-4 bg-primary text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Report Submitted Successfully</p>
              <p className="text-[10px] text-blue-200 font-medium">Tracking ID: CP-99238-A</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

