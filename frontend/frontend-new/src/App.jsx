import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Yield from "./pages/Yield";
import Rainfall from "./pages/Rainfall";
import Soil from "./pages/Soil";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/rainfall" element={<Rainfall />} />
      <Route path="/yield" element={<Yield />} />

<Route path="/soil" element={<Soil />} />
    </Routes>
  );
}