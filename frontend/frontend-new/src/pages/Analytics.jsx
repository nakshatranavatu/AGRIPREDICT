import { useState } from "react";
import Sidebar from "../components/Sidebar";

function Predict() {
  const [result, setResult] = useState(null);

  const handlePredict = async () => {
    const res = await fetch("http://127.0.0.1:8000/api/predict-yield/?state=Telangana&crop=Rice");
    const data = await res.json();
    setResult(data.predicted_yield);
  };

  return (
    <div className="container">
      <Sidebar />

      <div className="main">
        <h1>Predict Yield</h1>

        <button onClick={handlePredict}>Predict</button>

        {result && <h2>Predicted Yield: {result}</h2>}
      </div>
    </div>
  );
}

export default Predict;