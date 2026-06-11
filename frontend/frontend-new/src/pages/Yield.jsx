import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CROPS = [
  "Arhar/Tur", "Bajra", "Cotton(lint)", "Groundnut", "Jowar",
  "Maize", "Moong(Green Gram)", "Other Rabi pulses", "Potato",
  "Rapeseed &Mustard", "Rice", "Sugarcane", "Sunflower",
  "Urad", "Wheat"
];

const SEASONS = ["Kharif", "Rabi", "Whole Year", "Summer", "Winter", "Autumn"];

export default function Yield() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    crop: "", season: "", area: "", production: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handlePredict = async () => {
    const { crop, season, area, production } = form;
    if (!crop || !season || !area || !production) {
      setError("Please fill in all fields."); return;
    }
    setError(""); setResult(null); setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/predict-yield/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop,
          season,
          area: parseFloat(area),
          production: parseFloat(production),
        }),
      });
      const data = await response.json();
      if (data.predicted_yield !== undefined) setResult(data.predicted_yield);
      else setError(data.error || "Unexpected response from server.");
    } catch (err) {
      setError("Failed to connect. Make sure the backend is running.");
    } finally { setLoading(false); }
  };

  const selectStyle = {
    width: "100%", padding: "10px 14px", borderRadius: "8px",
    border: "1px solid #1e293b", background: "#020617",
    color: "white", fontSize: "14px", outline: "none",
    boxSizing: "border-box", appearance: "none",
  };

  const inputStyle = { ...selectStyle };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#020617", color: "white", fontFamily: "sans-serif" }}>

      {/* SIDEBAR */}
      <div style={{ width: "240px", background: "#0a1628", padding: "32px 20px", display: "flex", flexDirection: "column", gap: "8px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "2px", marginBottom: "32px" }}>AGRIPREDICT</h2>
        {[
          { label: "Dashboard", path: "/dashboard" },
          { label: "Predict",   path: "/yield" },
          { label: "Analytics", path: "/rainfall" },
          { label: "Insights",  path: "/soil" },
        ].map(item => (
          <div key={item.label} onClick={() => navigate(item.path)}
            style={{
              padding: "10px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "14px",
              background: item.label === "Predict" ? "linear-gradient(135deg, #1e40af, #3b82f6)" : "transparent",
              color: item.label === "Predict" ? "white" : "#94a3b8",
              fontWeight: item.label === "Predict" ? "600" : "400",
            }}>
            {item.label}
          </div>
        ))}
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: "48px 40px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", marginBottom: "6px" }}>Yield Prediction</h1>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "36px" }}>
          Select crop details to predict expected yield using ML (R² = 0.997)
        </p>

        {/* INPUT CARD */}
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "32px", maxWidth: "620px", marginBottom: "32px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>

            {/* Crop */}
            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>CROP</label>
              <select value={form.crop} onChange={e => handleChange("crop", e.target.value)} style={selectStyle}>
                <option value="">Select crop</option>
                {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Season */}
            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>SEASON</label>
              <select value={form.season} onChange={e => handleChange("season", e.target.value)} style={selectStyle}>
                <option value="">Select season</option>
                {SEASONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Area */}
            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>AREA (hectares)</label>
              <input
                type="number" placeholder="e.g. 35000"
                value={form.area} onChange={e => handleChange("area", e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Production */}
            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#64748b", marginBottom: "6px", letterSpacing: "0.5px" }}>PRODUCTION (tonnes)</label>
              <input
                type="number" placeholder="e.g. 12000"
                value={form.production} onChange={e => handleChange("production", e.target.value)}
                style={inputStyle}
              />
            </div>

          </div>

          {error && <p style={{ color: "#f87171", fontSize: "13px", marginBottom: "14px" }}>{error}</p>}

          <button onClick={handlePredict}
            style={{
              width: "100%", padding: "12px", borderRadius: "10px", border: "none",
              background: loading ? "#1e293b" : "linear-gradient(135deg, #1e40af, #3b82f6)",
              color: loading ? "#64748b" : "white",
              fontSize: "15px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer",
              letterSpacing: "0.5px", transition: "opacity 0.2s",
            }}>
            {loading ? "Predicting..." : "Predict Yield →"}
          </button>
        </div>

        {/* RESULT */}
        {result !== null && (
          <div style={{
            background: "linear-gradient(135deg, #0f2a1a, #0a1628)",
            border: "1px solid #166534", borderRadius: "16px",
            padding: "32px", maxWidth: "620px", textAlign: "center",
          }}>
            <p style={{ color: "#86efac", fontSize: "13px", letterSpacing: "1px", marginBottom: "8px" }}>
              PREDICTED YIELD
            </p>
            <p style={{ fontSize: "52px", fontWeight: "800", color: "white", margin: "0 0 6px 0" }}>
              {result}
              <span style={{ fontSize: "20px", color: "#86efac", marginLeft: "8px" }}>tons/ha</span>
            </p>
            <p style={{ color: "#4ade80", fontSize: "13px" }}>
              {form.crop} · {form.season} · {form.area} ha
            </p>
          </div>
        )}
      </div>
    </div>
  );
}