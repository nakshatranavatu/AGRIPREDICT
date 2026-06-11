import { useState } from "react";
import {
  LineChart, Line,
  BarChart, Bar,
  ScatterChart, Scatter,
  AreaChart, Area,
  XAxis, YAxis, Tooltip,
  CartesianGrid, Legend,
  ResponsiveContainer, ZAxis,
} from "recharts";

const CHART_TYPES = [
  { id: "line",    label: "Line Chart" },
  { id: "bar",     label: "Bar Chart" },
  { id: "area",    label: "Area Chart" },
  { id: "scatter", label: "Scatter Plot" },
  { id: "dualbar", label: "Grouped Bar" },
  { id: "histogram", label: "Histogram" },
];

const tooltipStyle = {
  contentStyle: {
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "8px",
    color: "white",
    fontSize: "13px",
  },
};

export default function Rainfall() {
  const [state, setState] = useState("");
  const [crop, setCrop] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chartType, setChartType] = useState("line");

  const fetchData = async () => {
    if (!state || !crop) { setError("Please enter both State and Crop."); return; }
    setError(""); setLoading(true); setData([]);
    try {
      const url = `http://127.0.0.1:8000/api/yield-rainfall-trend/?state=${encodeURIComponent(state)}&crop=${encodeURIComponent(crop)}`;
      const response = await fetch(url);
      const result = await response.json();
      if (Array.isArray(result) && result.length > 0) setData(result);
      else if (result.data?.length > 0) setData(result.data);
      else setError("No data found for this state/crop combination.");
    } catch {
      setError("Failed to fetch. Make sure the backend is running.");
    } finally { setLoading(false); }
  };

  // For histogram — bucket avg_yield into ranges
  const histogramData = (() => {
    if (!data.length) return [];
    const yields = data.map(d => d.avg_yield);
    const min = Math.floor(Math.min(...yields));
    const max = Math.ceil(Math.max(...yields));
    const bucketSize = (max - min) / 6 || 1;
    const buckets = Array.from({ length: 6 }, (_, i) => ({
      range: `${(min + i * bucketSize).toFixed(1)}–${(min + (i + 1) * bucketSize).toFixed(1)}`,
      count: 0,
    }));
    yields.forEach(y => {
      const idx = Math.min(Math.floor((y - min) / bucketSize), 5);
      buckets[idx].count++;
    });
    return buckets;
  })();

  const sharedAxis = {
    xAxis: <XAxis dataKey="year" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />,
    yieldAxis: <YAxis yAxisId="yield" orientation="left" stroke="#6366f1" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Yield", angle: -90, position: "insideLeft", fill: "#6366f1", fontSize: 11 }} />,
    rainfallAxis: <YAxis yAxisId="rainfall" orientation="right" stroke="#22c55e" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Rainfall (mm)", angle: 90, position: "insideRight", fill: "#22c55e", fontSize: 11 }} />,
    grid: <CartesianGrid stroke="#1e293b" />,
    legend: <Legend wrapperStyle={{ color: "#94a3b8", fontSize: "13px" }} />,
  };

  const renderChart = () => {
    if (!data.length) return null;

    if (chartType === "line") return (
      <ResponsiveContainer width="100%" height={380}>
        <LineChart data={data} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
          {sharedAxis.grid}{sharedAxis.xAxis}{sharedAxis.yieldAxis}{sharedAxis.rainfallAxis}
          <Tooltip {...tooltipStyle} />
          {sharedAxis.legend}
          <Line yAxisId="yield" type="monotone" dataKey="avg_yield" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} name="Avg Yield" />
          <Line yAxisId="rainfall" type="monotone" dataKey="annual_rainfall" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 3 }} name="Annual Rainfall" />
        </LineChart>
      </ResponsiveContainer>
    );

    if (chartType === "area") return (
      <ResponsiveContainer width="100%" height={380}>
        <AreaChart data={data} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
          <defs>
            <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
          </defs>
          {sharedAxis.grid}{sharedAxis.xAxis}{sharedAxis.yieldAxis}{sharedAxis.rainfallAxis}
          <Tooltip {...tooltipStyle} />{sharedAxis.legend}
          <Area yAxisId="yield" type="monotone" dataKey="avg_yield" stroke="#6366f1" fill="url(#yieldGrad)" strokeWidth={2} name="Avg Yield" />
          <Area yAxisId="rainfall" type="monotone" dataKey="annual_rainfall" stroke="#22c55e" fill="url(#rainGrad)" strokeWidth={2} name="Annual Rainfall" />
        </AreaChart>
      </ResponsiveContainer>
    );

    if (chartType === "bar") return (
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={data} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
          {sharedAxis.grid}{sharedAxis.xAxis}{sharedAxis.yieldAxis}{sharedAxis.rainfallAxis}
          <Tooltip {...tooltipStyle} />{sharedAxis.legend}
          <Bar yAxisId="yield" dataKey="avg_yield" fill="#6366f1" name="Avg Yield" radius={[4, 4, 0, 0]} />
          <Bar yAxisId="rainfall" dataKey="annual_rainfall" fill="#22c55e" name="Annual Rainfall" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );

    if (chartType === "dualbar") return (
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={data} barCategoryGap="20%" barGap={4} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
          {sharedAxis.grid}{sharedAxis.xAxis}{sharedAxis.yieldAxis}{sharedAxis.rainfallAxis}
          <Tooltip {...tooltipStyle} />{sharedAxis.legend}
          <Bar yAxisId="yield" dataKey="avg_yield" fill="#6366f1" name="Avg Yield" radius={[3, 3, 0, 0]} />
          <Bar yAxisId="rainfall" dataKey="annual_rainfall" fill="#22c55e" name="Annual Rainfall" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );

    if (chartType === "scatter") return (
      <ResponsiveContainer width="100%" height={380}>
        <ScatterChart margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
          {sharedAxis.grid}
          <XAxis dataKey="annual_rainfall" name="Rainfall (mm)" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Rainfall (mm)", position: "insideBottom", offset: -5, fill: "#94a3b8", fontSize: 12 }} />
          <YAxis dataKey="avg_yield" name="Avg Yield" stroke="#6366f1" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Yield", angle: -90, position: "insideLeft", fill: "#6366f1", fontSize: 11 }} />
          <ZAxis range={[60, 60]} />
          <Tooltip {...tooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
          <Legend wrapperStyle={{ color: "#94a3b8", fontSize: "13px" }} />
          <Scatter name="Rainfall vs Yield" data={data} fill="#6366f1" />
        </ScatterChart>
      </ResponsiveContainer>
    );

    if (chartType === "histogram") return (
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={histogramData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid stroke="#1e293b" />
          <XAxis dataKey="range" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Yield Range (tons/ha)", position: "insideBottom", offset: -5, fill: "#94a3b8", fontSize: 12 }} />
          <YAxis stroke="#6366f1" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Frequency", angle: -90, position: "insideLeft", fill: "#6366f1", fontSize: 11 }} />
          <Tooltip {...tooltipStyle} />
          <Bar dataKey="count" fill="#6366f1" name="Frequency" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "#020617", color: "white", padding: "40px", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: "26px", marginBottom: "6px" }}>Rainfall vs Yield Analysis</h1>
      <p style={{ color: "#94a3b8", marginBottom: "28px", fontSize: "14px" }}>
        Visualize how rainfall correlates with crop yield over the years
      </p>

      {/* INPUTS */}
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
        {[
          { val: state, set: setState, ph: "State (e.g. Telangana)" },
          { val: crop, set: setCrop, ph: "Crop (e.g. Rice)" },
        ].map(({ val, set, ph }) => (
          <input key={ph} type="text" placeholder={ph} value={val}
            onChange={e => set(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "white", fontSize: "14px", outline: "none", minWidth: "200px" }}
          />
        ))}
        <button onClick={fetchData}
          style={{ padding: "10px 24px", borderRadius: "8px", border: "none", background: "linear-gradient(135deg, #1e40af, #3b82f6)", color: "white", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
          {loading ? "Loading..." : "Get Data"}
        </button>
      </div>

      {error && <p style={{ color: "#f87171", marginBottom: "16px", fontSize: "14px" }}>{error}</p>}

      {/* CHART TYPE SWITCHER */}
      {data.length > 0 && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          {CHART_TYPES.map(ct => (
            <button key={ct.id} onClick={() => setChartType(ct.id)}
              style={{
                padding: "7px 16px", borderRadius: "20px", fontSize: "13px", cursor: "pointer", fontWeight: "500",
                border: chartType === ct.id ? "none" : "1px solid #334155",
                background: chartType === ct.id ? "linear-gradient(135deg, #1e40af, #3b82f6)" : "#0f172a",
                color: chartType === ct.id ? "white" : "#94a3b8",
                transition: "all 0.2s",
              }}>
              {ct.label}
            </button>
          ))}
        </div>
      )}

      {/* CHART */}
      {data.length > 0 && (
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", padding: "24px", borderRadius: "16px" }}>
          <h2 style={{ marginBottom: "20px", fontSize: "16px", color: "#e2e8f0" }}>
            {CHART_TYPES.find(c => c.id === chartType)?.label} — {state} / {crop}
          </h2>
          {renderChart()}
        </div>
      )}
    </div>
  );
}