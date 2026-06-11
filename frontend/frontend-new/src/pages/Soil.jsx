import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CROPS = ["Rice", "Wheat", "Maize", "Sugarcane", "Cotton", "Groundnut", "Bajra", "Jowar"];
const STATES = ["Telangana", "Punjab", "Maharashtra", "Karnataka", "Tamil Nadu", "Uttar Pradesh", "Bihar", "Rajasthan"];

// Different nutrient profiles per crop
const cropProfiles = {
  Rice:      { N: 78, P: 52, K: 30, Zn: 61, Fe: 80, S: 38 },
  Wheat:     { N: 85, P: 70, K: 65, Zn: 45, Fe: 60, S: 55 },
  Maize:     { N: 72, P: 60, K: 55, Zn: 70, Fe: 65, S: 42 },
  Sugarcane: { N: 90, P: 45, K: 80, Zn: 38, Fe: 55, S: 48 },
  Cotton:    { N: 65, P: 55, K: 70, Zn: 50, Fe: 45, S: 60 },
  Groundnut: { N: 55, P: 75, K: 60, Zn: 65, Fe: 70, S: 72 },
  Bajra:     { N: 60, P: 48, K: 42, Zn: 55, Fe: 75, S: 35 },
  Jowar:     { N: 68, P: 42, K: 38, Zn: 48, Fe: 72, S: 30 },
};

// Tips per crop
const cropTips = {
  Rice:      ["Increase Potassium (K) — apply potash fertilizer before sowing.", "Boost Sulfur (S) — use gypsum or sulfate-based fertilizers.", "Nitrogen levels are optimal — maintain organic matter input.", "Monitor water-logged soils for Iron toxicity."],
  Wheat:     ["Nitrogen and Phosphorus are well balanced for Wheat.", "Zinc is slightly low — apply zinc sulfate @ 25 kg/ha.", "Maintain Potassium levels with muriate of potash.", "Sulfur is adequate — no immediate action needed."],
  Maize:     ["Zinc levels are good — ideal for Maize growth.", "Boost Potassium slightly before tasseling stage.", "Iron levels are healthy — no supplementation needed.", "Apply urea in splits to maintain Nitrogen efficiency."],
  Sugarcane: ["Potassium is high — ideal for Sugarcane yield.", "Zinc needs attention — apply foliar zinc spray.", "Nitrogen is excellent — reduce chemical N, add organic compost.", "Sulfur levels are moderate — monitor during ratoon crop."],
  Cotton:    ["Potassium is critical for Cotton boll development — maintain levels.", "Iron is low — apply ferrous sulfate as foliar spray.", "Nitrogen is moderate — apply in 3 splits during growth.", "Sulfur is adequate for Cotton fiber quality."],
  Groundnut: ["Phosphorus is high — good for root nodule development.", "Sulfur is excellent — supports oil content in Groundnut.", "Nitrogen is low — inoculate seeds with Rhizobium bacteria.", "Zinc levels are healthy — no action needed."],
  Bajra:     ["Iron levels are strong — ideal for Bajra in sandy soils.", "Potassium is low — apply muriate of potash before sowing.", "Sulfur needs attention — apply 20 kg/ha sulfur fertilizer.", "Nitrogen is moderate — top dress with urea at tillering."],
  Jowar:     ["Sulfur is critically low — apply gypsum immediately.", "Potassium needs boosting — apply potash before flowering.", "Iron is healthy — suits Jowar's drought tolerance.", "Nitrogen is moderate — apply organic manure for slow release."],
};

const getLevel = (val) => {
  if (val >= 70) return { level: "High", color: "#22c55e", bg: "#0f2a1a", border: "#166534" };
  if (val >= 45) return { level: "Medium", color: "#f59e0b", bg: "#1a1500", border: "#854d0e" };
  return { level: "Low", color: "#f87171", bg: "#1a0a0a", border: "#991b1b" };
};

const tooltipStyle = {
  contentStyle: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "white" }
};

export default function Soil() {
  const navigate = useNavigate();
  const [crop, setCrop] = useState("");
  const [state, setState] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleAnalyze = () => {
    if (!crop || !state) return;
    setSubmitted(true);
  };

  const profile = cropProfiles[crop] || null;
  const nutrients = profile ? [
    { name: "Nitrogen (N)", key: "N", value: profile.N },
    { name: "Phosphorus (P)", key: "P", value: profile.P },
    { name: "Potassium (K)", key: "K", value: profile.K },
    { name: "Zinc (Zn)", key: "Zn", value: profile.Zn },
    { name: "Iron (Fe)", key: "Fe", value: profile.Fe },
    { name: "Sulfur (S)", key: "S", value: profile.S },
  ].map(n => ({ ...n, ...getLevel(n.value) })) : [];

  const healthScore = nutrients.length
    ? Math.round(nutrients.reduce((a, n) => a + n.value, 0) / nutrients.length)
    : 0;

  const tips = cropTips[crop] || [];
  const chartData = nutrients.map(n => ({ name: n.key, value: n.value, color: n.color }));

  const selectStyle = {
    padding: "10px 16px", borderRadius: "8px", border: "1px solid #334155",
    background: "#0f172a", color: "white", fontSize: "14px",
    outline: "none", appearance: "none", minWidth: "200px", cursor: "pointer"
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#020617", color: "white", fontFamily: "sans-serif" }}>

      {/* SIDEBAR */}
      <div style={{ width: "240px", background: "#0a1628", padding: "32px 20px", display: "flex", flexDirection: "column", gap: "8px", flexShrink: 0 }}>
        <h2 style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "2px", marginBottom: "32px" }}>AGRIPREDICT</h2>
        {[
          { label: "Dashboard", path: "/dashboard" },
          { label: "Predict", path: "/yield" },
          { label: "Analytics", path: "/rainfall" },
          { label: "Insights", path: "/soil" },
        ].map(item => (
          <div key={item.label} onClick={() => navigate(item.path)}
            style={{
              padding: "10px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "14px",
              background: item.label === "Insights" ? "linear-gradient(135deg, #1e40af, #3b82f6)" : "transparent",
              color: item.label === "Insights" ? "white" : "#94a3b8",
              fontWeight: item.label === "Insights" ? "600" : "400",
            }}>
            {item.label}
          </div>
        ))}
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: "48px 40px", overflowY: "auto" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", marginBottom: "6px" }}>Soil Insights</h1>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "32px" }}>
          Select your crop and state to get nutrient analysis and recommendations
        </p>

        {/* SELECTORS */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "32px", alignItems: "flex-end" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>CROP</label>
            <select value={crop} onChange={e => { setCrop(e.target.value); setSubmitted(false); }} style={selectStyle}>
              <option value="">Select crop</option>
              {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>STATE</label>
            <select value={state} onChange={e => { setState(e.target.value); setSubmitted(false); }} style={selectStyle}>
              <option value="">Select state</option>
              {STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button onClick={handleAnalyze}
            disabled={!crop || !state}
            style={{
              padding: "10px 28px", borderRadius: "8px", border: "none",
              background: (!crop || !state) ? "#1e293b" : "linear-gradient(135deg, #1e40af, #3b82f6)",
              color: (!crop || !state) ? "#64748b" : "white",
              fontSize: "14px", fontWeight: "600",
              cursor: (!crop || !state) ? "not-allowed" : "pointer",
            }}>
            Analyze Soil →
          </button>
        </div>

        {/* RESULTS */}
        {submitted && nutrients.length > 0 && (
          <>
            {/* TOP ROW */}
            <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "24px", marginBottom: "24px" }}>

              {/* Health Score */}
              <div style={{
                background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px",
                padding: "28px 20px", textAlign: "center", display: "flex",
                flexDirection: "column", alignItems: "center", justifyContent: "center"
              }}>
                <p style={{ color: "#94a3b8", fontSize: "11px", letterSpacing: "1px", marginBottom: "12px" }}>SOIL HEALTH SCORE</p>
                <div style={{
                  width: "90px", height: "90px", borderRadius: "50%",
                  border: `4px solid ${healthScore >= 70 ? "#22c55e" : healthScore >= 45 ? "#f59e0b" : "#f87171"}`,
                  display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "10px"
                }}>
                  <span style={{ fontSize: "26px", fontWeight: "800", color: "white" }}>{healthScore}</span>
                </div>
                <p style={{ color: healthScore >= 70 ? "#22c55e" : healthScore >= 45 ? "#f59e0b" : "#f87171", fontSize: "13px", fontWeight: "600" }}>
                  {healthScore >= 70 ? "Good" : healthScore >= 45 ? "Moderate" : "Poor"}
                </p>
                <p style={{ color: "#475569", fontSize: "11px", marginTop: "4px" }}>{crop} · {state}</p>
              </div>

              {/* Nutrient Badges */}
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "24px" }}>
                <p style={{ color: "#94a3b8", fontSize: "11px", letterSpacing: "1px", marginBottom: "16px" }}>NUTRIENT LEVELS</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                  {nutrients.map(n => (
                    <div key={n.name} style={{ background: n.bg, border: `1px solid ${n.border}`, borderRadius: "12px", padding: "14px 16px" }}>
                      <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "6px" }}>{n.name}</p>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: "20px", fontWeight: "700", color: n.color }}>{n.value}</span>
                        <span style={{ fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px", border: `1px solid ${n.border}`, color: n.color }}>{n.level}</span>
                      </div>
                      <div style={{ marginTop: "8px", background: "#1e293b", borderRadius: "4px", height: "4px" }}>
                        <div style={{ width: `${n.value}%`, background: n.color, borderRadius: "4px", height: "4px" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CHART */}
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "24px", marginBottom: "24px" }}>
              <p style={{ color: "#94a3b8", fontSize: "11px", letterSpacing: "1px", marginBottom: "20px" }}>NUTRIENT DISTRIBUTION</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Level">
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* TIPS */}
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "24px" }}>
              <p style={{ color: "#94a3b8", fontSize: "11px", letterSpacing: "1px", marginBottom: "16px" }}>RECOMMENDATIONS FOR {crop.toUpperCase()}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {tips.map((tip, i) => (
                  <div key={i} style={{ display: "flex", gap: "14px", alignItems: "flex-start", background: "#020617", border: "1px solid #1e293b", borderRadius: "10px", padding: "14px 16px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#3b82f6", background: "#0f2040", borderRadius: "6px", padding: "2px 8px", flexShrink: 0 }}>
                      {i + 1}
                    </span>
                    <p style={{ fontSize: "14px", color: "#cbd5e1", margin: 0, lineHeight: "1.5" }}>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}