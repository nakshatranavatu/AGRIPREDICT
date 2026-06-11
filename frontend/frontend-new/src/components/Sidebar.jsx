import { useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  return (
    <div className="sidebar">
      <h2 className="logo">AgriPredict</h2>

      <ul>
        <li onClick={() => navigate("/dashboard")}>Dashboard</li>
        <li onClick={() => navigate("/predict")}>Predict</li>
        <li onClick={() => navigate("/analytics")}>Analytics</li>
      </ul>
    </div>
  );
}

export default Sidebar;