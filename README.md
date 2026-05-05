# 🛡️ CivicPulse — AI-Powered Civic Platform

**Bridging the Gap Between Citizens and Government Through Predictive Intelligence.**

CivicPulse is a next-generation civic engagement platform that empowers citizens to report infrastructure issues while providing local governments with the AI-driven analytics needed to resolve them before they become critical.

## 🚀 Vision
In modern cities, infrastructure failures often remain invisible until they cause accidents or service outages. CivicPulse uses computer vision and predictive modeling to identify risks early, optimize maintenance workflows, and build community trust through transparency.

---

## ✨ Features

### 🛠️ For Citizens
- **One-Tap Reporting:** Snap a photo of a pothole, leak, or electrical hazard. AI handles the categorization and GPS tagging.
- **Volunteer Rewards:** Join community initiatives, earn "Impact Points," and download verified service certificates (PDF).
- **Transparency Dashboard:** Real-time map viewing of all municipal reports and their live status.

### 🏛️ For Government
- **Municipal Control Center:** A Kanban-style administrative portal with drag-and-drop workflow management.
- **Predictive Analytics:** AI forecasts infrastructure health, highlighting areas with a high probability of failure.
- **SLA Tracking:** Automated timers for "Submitted" vs "Resolved" states to ensure accountability.

---

## 🛠️ Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion
- **Backend:** Express.js (Node.js)
- **Data Viz:** Chart.js, Leaflet.js
- **Tools:** jsPDF (Certificate Generation), Lucide Icons
- **AI Integration:** Google Gemini API (Visual Analysis & Predictive Risk)

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18+)
- NPM or PNPM

### Installation

1. **Clone and Install:**
   ```bash
   npm install
   ```

2. **Environment Setup:**
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_key_here
   ```

3. **Development Mode:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ Admin Access
- **Portal URL:** `/gov`
- **User:** `admin`
- **Pass:** `civicpulse2024`

---

## 🏆 Developed by
**Team PulseFoundry**
*Building for a more resilient future.*
