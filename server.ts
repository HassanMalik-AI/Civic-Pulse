import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl || "https://placeholder.supabase.co", supabaseKey || "placeholder");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date() });
  });

  // Admin APIs
  app.get("/api/admin/pending/:type", async (req, res) => {
    const { type } = req.params;
    const table = type === "gov" ? "gov_users" : "org_users";
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/status/:type/:id", async (req, res) => {
    const { type, id } = req.params;
    const { status, email } = req.body;
    const table = type === "gov" ? "gov_users" : "org_users";
    try {
      const { data, error } = await supabase
        .from(table)
        .update({ status })
        .eq("id", id)
        .select();
      
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("User record not found");

      if (process.env.RESEND_API_KEY) {
        let subject = "";
        let message = "";

        if (status === "approved") {
          subject = "Your CivicPulse account has been approved";
          message = type === "gov" 
            ? "Your CivicPulse account has been approved. Login at: civicpulse.pk/gov"
            : `Your CivicPulse organization account for has been approved. Login at: civicpulse.pk/org-portal`;
        } else {
          subject = "CivicPulse Account Update";
          message = "Your account request was not approved. Contact admin@civicpulse.pk for details";
        }
        
        try {
          await resend.emails.send({
            from: "CivicPulse Administrator <admin@civicpulse.pk>",
            to: email,
            subject: subject,
            text: message
          });
        } catch (emailErr) {
          console.error("Email notification failed:", emailErr);
        }
      }

      res.json(data[0]);
    } catch (error: any) {
      console.error("Status update error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // User Registration Sync
  app.post("/api/auth/register/gov", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("gov_users")
        .insert([{
          full_name: req.body.full_name,
          email: req.body.email,
          department: req.body.department,
          designation: req.body.designation,
          phone: req.body.phone,
          status: "pending"
        }])
        .select();
      if (error) throw error;

      if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
          from: "CivicPulse System <system@civicpulse.pk>",
          to: "admin@civicpulse.pk",
          subject: "New Government Account Request",
          text: `A new government account request from ${req.body.email} (${req.body.full_name}) is pending review.`
        });
      }

      res.status(201).json(data[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/register/org", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("org_users")
        .insert([{
          org_name: req.body.org_name,
          org_type: req.body.org_type,
          contact_person: req.body.contact_person,
          email: req.body.email,
          phone: req.body.phone,
          city: req.body.city || "Faisalabad",
          registration_number: req.body.registration_number,
          description: req.body.description,
          status: "pending"
        }])
        .select();
      if (error) throw error;

      if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
          from: "CivicPulse System <system@civicpulse.pk>",
          to: "admin@civicpulse.pk",
          subject: "New Organization Registration Request",
          text: `A new organization registration request from ${req.body.email} (${req.body.org_name}) is pending review.`
        });
      }

      res.status(201).json(data[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/auth/user/:type/:email", async (req, res) => {
    const { type, email } = req.params;
    const table = type === "gov" ? "gov_users" : "org_users";
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("email", email)
        .single();
      if (error) {
        if (error.code === 'PGRST116') return res.json(null);
        throw error;
      }
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/test-db", async (req, res) => {
    const start = Date.now();
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("id")
        .limit(1);
      
      if (error) throw error;
      res.json({ 
        status: "connected", 
        message: "Supabase is working", 
        latency: Date.now() - start 
      });
    } catch (error: any) {
      res.status(500).json({ 
        status: "error", 
        message: error.message, 
        latency: Date.now() - start 
      });
    }
  });

  app.get("/api/test-ai", async (req, res) => {
    const start = Date.now();
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Reply with just the word WORKING",
      });
      const text = response.text;
      
      if (text && text.includes("WORKING")) {
        res.json({ status: "connected", latency: Date.now() - start });
      } else {
        throw new Error("Unexpected AI response: " + text);
      }
    } catch (error: any) {
      res.status(500).json({ 
        status: "error", 
        message: error.message, 
        latency: Date.now() - start 
      });
    }
  });

  app.get("/api/reports", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching reports:", error.message);
      res.status(500).json({ error: error.message });
    }
  });

  // Opportunities API
  app.get("/api/opportunities", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/opportunities/org/:orgName", async (req, res) => {
    const { orgName } = req.params;
    try {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("org_name", orgName)
        .order("created_at", { ascending: false });
      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/opportunities", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("opportunities")
        .insert([req.body])
        .select();
      if (error) throw error;
      res.status(201).json(data[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/opportunities/:id/join", async (req, res) => {
    const { id } = req.params;
    try {
      // Get current spots
      const { data: current } = await supabase
        .from("opportunities")
        .select("filled_spots, total_spots")
        .eq("id", id)
        .single();
      
      if (current && current.filled_spots < current.total_spots) {
        const { data, error } = await supabase
          .from("opportunities")
          .update({ filled_spots: current.filled_spots + 1 })
          .eq("id", id)
          .select();
        if (error) throw error;
        res.json(data[0]);
      } else {
        res.status(400).json({ error: "Opportunity is full" });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/opportunities/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const { error } = await supabase
        .from("opportunities")
        .delete()
        .eq("id", id);
      if (error) throw error;
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/reports/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const { data, error } = await supabase
        .from("reports")
        .update({ status })
        .eq("id", id)
        .select();

      if (error) throw error;
      res.json(data[0]);
    } catch (error: any) {
      console.error("Error updating status:", error.message);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reports", async (req, res) => {
    const { category, description, address_description, lat, lng, image, analysis } = req.body;
    try {
      const { data, error } = await supabase
        .from("reports")
        .insert([{
          image_url: image,
          lat,
          lng,
          category,
          description: address_description ? `${description} (At: ${address_description})` : description,
          severity_score: analysis?.severity_score || 5,
          escalation_risk: analysis?.escalation_risk || "MEDIUM",
          recommended_department: analysis?.recommended_department || "General Maintenance",
          predicted_days_to_critical: analysis?.predicted_days_to_critical || 10,
          confidence: analysis?.confidence || "85%",
          status: "Submitted"
        }])
        .select();

      if (error) throw error;
      res.status(201).json(data[0]);
    } catch (error: any) {
      console.error("Error creating report:", error.message);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    const { image, lat, lng, category, description, address_description } = req.body;
    
    // In a real scenario, we'd call Gemini here. 
    // Using mock analysis for demonstration as requested.
    const analysis = getMockAnalysis();

    try {
      const { data, error } = await supabase
        .from("reports")
        .insert([{
          image_url: image, // Base64 string as requested
          lat,
          lng,
          category,
          description: address_description ? `${description} (At: ${address_description})` : description,
          severity_score: analysis.severity_score,
          escalation_risk: analysis.escalation_risk,
          recommended_department: analysis.recommended_department,
          predicted_days_to_critical: analysis.predicted_days_to_critical,
          confidence: analysis.confidence,
          status: "Submitted"
        }])
        .select();

      if (error) throw error;
      res.json({ ...analysis, db_id: data[0].id });
    } catch (error: any) {
      console.error("Error saving report:", error.message);
      res.status(500).json({ error: error.message });
    }
  });

  function getMockAnalysis() {
    return {
      issue_type: "Road Damage - Pothole",
      severity_score: 8,
      escalation_risk: "HIGH",
      recommended_department: "Municipal Roads Authority",
      predicted_days_to_critical: 7,
      confidence: "94%",
      brief_analysis: "Visual evidence suggests significant sub-base failure; immediate repair recommended to prevent accidents."
    };
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
