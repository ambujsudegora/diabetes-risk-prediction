import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import StatsDashboard from "./components/StatsDashboard";
import RiskAssessment from "./components/RiskAssessment";
import ModelDashboard from "./components/ModelDashboard";
import BmiTool from "./components/BmiTool";
import HistoryList from "./components/HistoryList";
import Insights from "./components/Insights";

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState("predict");
  const [particles, setParticles] = useState([]);
  
  const [form, setForm] = useState({
    pregnancies: "",
    glucose: "",
    bloodPressure: "",
    skinThickness: "",
    insulin: "",
    bmi: "",
    pedigree: "",
    age: "",
  });

  const [history, setHistory] = useState([]);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [featureImportances, setFeatureImportances] = useState(null);

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * 5,
      size: 2 + Math.random() * 4,
    }));
    setParticles(newParticles);

    const saved = JSON.parse(localStorage.getItem("diabetesHistory") || "[]");
    setHistory(saved);
  }, []);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5000/metrics");
        if (response.ok) {
          const data = await response.json();
          setModelMetrics(data.metrics);
          setFeatureImportances(data.feature_importances);
        }
      } catch (err) {
        console.warn("FastAPI offline: model metrics fallback to defaults.", err);
      }
    };
    fetchMetrics();
  }, [history]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("diabetesHistory");
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-all duration-700 ${
        darkMode
          ? "bg-[#0a0a0f]"
          : "bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className={`absolute rounded-full ${
              darkMode ? "bg-purple-500/20" : "bg-purple-400/30"
            }`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animation: `float ${particle.duration}s ease-in-out ${particle.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div
          className={`absolute inset-0 ${
            darkMode
              ? "bg-[linear-gradient(rgba(139,92,246,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.15)_1px,transparent_1px)]"
              : "bg-[linear-gradient(rgba(99,102,241,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.1)_1px,transparent_1px)]"
          } bg-[size:60px_60px]`}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <Header darkMode={darkMode} setDarkMode={setDarkMode} />

        <StatsDashboard darkMode={darkMode} modelMetrics={modelMetrics} />

        <div
          className={`flex flex-wrap gap-2 mb-8 p-2 rounded-2xl ${
            darkMode
              ? "bg-gray-800/40 backdrop-blur-xl border border-gray-700/40"
              : "bg-white/60 backdrop-blur-xl border border-gray-200"
          }`}
        >
          {[
            { id: "predict", label: "Risk Analysis", icon: "🔍" },
            { id: "model", label: "Model Dashboard", icon: "📊" },
            { id: "tools", label: "Health Tools", icon: "⚖️" },
            { id: "history", label: "History Log", icon: "⏰" },
            { id: "insights", label: "Insights", icon: "🔬" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 min-w-[120px] ${
                activeTab === tab.id
                  ? darkMode
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                  : darkMode
                  ? "text-gray-400 hover:text-white"
                  : "text-gray-650 hover:text-gray-900"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="transition-all duration-300">
          {activeTab === "predict" && (
            <RiskAssessment
              darkMode={darkMode}
              form={form}
              setForm={setForm}
              history={history}
              setHistory={setHistory}
            />
          )}

          {activeTab === "model" && (
            <ModelDashboard
              darkMode={darkMode}
              metrics={modelMetrics}
              featureImportances={featureImportances}
            />
          )}

          {activeTab === "tools" && (
            <BmiTool darkMode={darkMode} setForm={setForm} />
          )}

          {activeTab === "history" && (
            <HistoryList
              darkMode={darkMode}
              history={history}
              clearHistory={clearHistory}
            />
          )}

          {activeTab === "insights" && <Insights darkMode={darkMode} />}
        </div>

        <footer
          className={`mt-16 pt-6 border-t text-center text-xs ${
            darkMode ? "border-gray-800 text-gray-500" : "border-gray-200 text-gray-550"
          }`}
        >
          <p className="font-medium tracking-wide">
            © {new Date().getFullYear()} Advanced Diabetes Diagnostics & ML System. All rights reserved.
          </p>
        </footer>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

export default App;
