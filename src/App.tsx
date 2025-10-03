import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Welcome, Dashboard, Send, Receive, History, Settings } from "./pages";
import { useWalletStore } from "./store/walletStore";

export default function App() {
  const { isUnlocked } = useWalletStore();

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/send" element={<Send />} />
        <Route path="/receive" element={<Receive />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}
