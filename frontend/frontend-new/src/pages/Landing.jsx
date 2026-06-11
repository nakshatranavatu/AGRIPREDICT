import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">

      <div className="overlay"></div>

      <div className="glass-card">
        <h1 className="title">AgriPredict</h1>
        <p className="subtitle">AI-powered agricultural intelligence</p>

        <button className="enter-btn" onClick={() => navigate("/dashboard")}>
          Enter Dashboard →
        </button>
      </div>

    </div>
  );
}