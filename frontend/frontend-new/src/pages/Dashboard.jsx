import { useNavigate } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer } from "recharts";
const sparkData = [
  { v: 820 }, { v: 860 }, { v: 790 }, { v: 910 }, { v: 880 }, { v: 950 }, { v: 920 },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>AGRIPREDICT</h2>
        <div className="menu">
          <div className="menu-item active" onClick={() => navigate("/dashboard")}>Dashboard</div>
          <div className="menu-item" onClick={() => navigate("/yield")}>Predict</div>
          <div className="menu-item" onClick={() => navigate("/rainfall")}>Analytics</div>
          <div className="menu-item" onClick={() => navigate("/soil")}>Insights</div>
        </div>
      </div>

      {/* MAIN */}
      <div className="main">

        {/* NAVBAR */}
        <div className="navbar">
          <h1>DASHBOARD</h1>
          <p>Welcome back</p>
        </div>

        {/* GRID */}
        <div className="grid">

          {/* YIELD CARD */}
          <div className="card yield-card" onClick={() => navigate("/yield")} style={{ cursor: "pointer" }}>
            <div className="card-icon">🌾</div>
            <h3>YIELD PREDICTION</h3>
            <p className="card-stat">2.8 <span>tons/hectare</span></p>
            <p className="card-sub" style={{ color: "#94a3b8", fontSize: "13px", marginTop: "8px" }}>
              Last prediction: Rice, Telangana
            </p>
            <p className="card-sub">Run prediction for your crop →</p>
          </div>

          {/* RAINFALL CARD — mini sparkline */}
          <div className="card rainfall-card" onClick={() => navigate("/rainfall")} style={{ cursor: "pointer" }}>
            <div className="card-icon">🌧️</div>
            <h3>RAINFALL ANALYSIS</h3>
            <p className="card-stat">920 <span>mm avg</span></p>

            {/* Mini sparkline */}
            <div style={{ width: "100%", height: "50px", marginTop: "10px", marginBottom: "6px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparkData}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card-trend">↑ Increasing trend</div>
            <p className="card-sub">Explore rainfall trends →</p>
          </div>

          {/* SOIL CARD */}
          <div className="card soil-card" onClick={() => navigate("/soil")} style={{ cursor: "pointer" }}>
            <div className="card-icon">🌱</div>
            <h3>SOIL HEALTH</h3>
            <div className="card-nutrients">
              <span className="nutrient high">N: High</span>
              <span className="nutrient med">P: Medium</span>
              <span className="nutrient low">K: Low</span>
            </div>
            <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: "10px" }}>
              Overall: Moderate fertility
            </p>
            <p className="card-sub">Analyze soil insights →</p>
          </div>

        </div>
      </div>
    </div>
  );
}