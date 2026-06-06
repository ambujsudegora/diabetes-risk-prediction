import React, { useState } from "react";

function HistoryList({ darkMode, history, clearHistory }) {
  const [selectedHistory, setSelectedHistory] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  const toggleHistorySelection = (index) => {
    if (selectedHistory.includes(index)) {
      setSelectedHistory(selectedHistory.filter((i) => i !== index));
    } else if (selectedHistory.length < 3) {
      setSelectedHistory([...selectedHistory, index]);
    }
  };

  const getRiskColor = (level) => {
    if (level === "Low Risk") return "#10b981";
    if (level === "Medium Risk") return "#f59e0b";
    return "#ef4444";
  };

  const getTrend = (oldVal, newVal, reverse = false) => {
    const o = Number(oldVal);
    const n = Number(newVal);
    
    if (o === n) {
      return { icon: "→", color: "text-gray-500 bg-gray-500/10 border-gray-500/20", label: "Steady" };
    }
    
    const improved = reverse ? n < o : n > o;
    
    return improved
      ? { icon: "↓ Improved", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "Improved" }
      : { icon: "↑ Elevated", color: "text-rose-400 bg-rose-500/10 border-rose-500/20", label: "Worsened" };
  };

  return (
    <div
      className={`rounded-3xl p-8 border ${
        darkMode
          ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-2xl"
          : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
      }`}
    >
      <div className="flex justify-between items-center mb-6">
        <h2
          className={`text-2xl font-extrabold flex items-center gap-2.5 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          <span>⏰</span> Assessment Archives
        </h2>
        {history.length > 0 && (
          <button
            onClick={() => {
              clearHistory();
              setSelectedHistory([]);
              setShowComparison(false);
            }}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition-all hover:scale-105 active:scale-95 border ${
              darkMode 
                ? "bg-red-500/10 text-red-400 border-red-500/25 hover:bg-red-500/20" 
                : "bg-red-50 text-red-650 border-red-100 hover:bg-red-100"
            }`}
          >
            Purge Archives
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4 opacity-25">📂</div>
          <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-650"} font-medium`}>
            No diagnostic runs logged in this session. Assess a patient in the Risk Analysis console.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <p className={`text-xs ${darkMode ? "text-purple-400" : "text-purple-650"} font-bold`}>
            💡 Compare trend changes: Select two past diagnostic cards to evaluate variations.
          </p>

          <div className="space-y-4">
            {history.map((item, index) => {
              const itemColor = getRiskColor(item.risk_level);
              const isSelected = selectedHistory.includes(index);

              return (
                <div
                  key={index}
                  onClick={() => toggleHistorySelection(index)}
                  className={`p-6 rounded-2xl border cursor-pointer transition-all hover:translate-x-0.5 ${
                    isSelected
                      ? "ring-2 ring-purple-500/50 border-purple-500 scale-[1.005]"
                      : darkMode
                      ? "bg-gray-955/40 border-gray-850 hover:border-gray-800 hover:bg-gray-955/60"
                      : "bg-white border-gray-150 hover:border-gray-250 hover:bg-gray-50/50"
                  }`}
                  style={!isSelected ? { borderColor: itemColor + "20" } : {}}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span
                        className="inline-block px-3 py-1 rounded-full text-white text-[10px] font-black uppercase tracking-wider shadow-sm"
                        style={{ background: itemColor }}
                      >
                        {item.risk_percentage}% - {item.risk_level}
                      </span>
                      <p className={`text-[10px] mt-2 font-bold ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                        🕒 {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs border ${
                        isSelected
                          ? "bg-purple-600 border-purple-650 text-white font-bold"
                          : darkMode
                          ? "border-gray-800 text-gray-700 bg-gray-900/40"
                          : "border-gray-200 text-gray-400 bg-gray-50"
                      }`}
                    >
                      {isSelected ? "✓" : ""}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {[
                      { label: "Glucose", val: item.inputs.glucose, unit: "mg/dL" },
                      { label: "BMI", val: item.inputs.bmi, unit: "kg/m²" },
                      { label: "BP", val: item.inputs.bloodPressure, unit: "mmHg" },
                      { label: "Age", val: item.inputs.age, unit: "yrs" },
                    ].map((m, idx) => (
                      <div key={idx} className={`p-2.5 rounded-xl border ${darkMode ? "bg-gray-900/30 border-gray-855" : "bg-gray-50/50 border-gray-150"}`}>
                        <span className="block text-[8px] font-black tracking-widest text-gray-505 uppercase">
                          {m.label}
                        </span>
                        <span className={`text-sm font-black mt-0.5 block ${darkMode ? "text-white" : "text-gray-900"}`}>
                          {m.val} <span className="text-[9px] font-normal opacity-60">{m.unit}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {selectedHistory.length >= 2 && (
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="w-full mt-6 py-4 rounded-2xl font-black bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 text-white hover:scale-[1.005] transition-all shadow-[0_4px_25px_rgba(168,85,247,0.35)] active:scale-100"
            >
              {showComparison ? "🙈 Close Comparison Analysis" : "🔄 Generate Comparative Health Trend"} ({selectedHistory.length})
            </button>
          )}

          {showComparison && selectedHistory.length >= 2 && (
            <div
              className={`mt-8 rounded-3xl p-6 border ${
                darkMode ? "bg-gray-955/60 border-gray-800/80" : "bg-gray-50/60 border-gray-200/80"
              } shadow-inner animate-fade-in`}
            >
              <h3
                className={`text-base font-extrabold mb-4 flex items-center gap-2 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                📊 Diagnostics Divergence (Older vs. Newer)
              </h3>
              
              {(() => {
                const sortedIndices = [...selectedHistory].sort((a, b) => b - a);
                const older = history[sortedIndices[0]];
                const latest = history[sortedIndices[sortedIndices.length - 1]];

                const metricsToCompare = [
                  { label: "Diabetes Risk Probability", oldKey: "risk_percentage", newKey: "risk_percentage", suffix: "%", rev: true, isInput: false },
                  { label: "Glucose concentration", oldKey: "glucose", newKey: "glucose", suffix: " mg/dL", rev: true, isInput: true },
                  { label: "Body Mass Index (BMI)", oldKey: "bmi", newKey: "bmi", suffix: " kg/m²", rev: true, isInput: true },
                  { label: "Systolic Blood Pressure", oldKey: "bloodPressure", newKey: "bloodPressure", suffix: " mmHg", rev: true, isInput: true },
                  { label: "Serum Insulin", oldKey: "insulin", newKey: "insulin", suffix: " ...", rev: true, isInput: true },
                  { label: "Age", oldKey: "age", newKey: "age", suffix: " yrs", rev: false, isInput: true },
                ];

                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 text-[9px] font-black uppercase tracking-wider text-gray-550 pb-2 border-b border-gray-500/10">
                      <span>Clinical Variable</span>
                      <span className="text-center">Older Diagnostic</span>
                      <span className="text-center">Divergence Trend</span>
                      <span className="text-center">Latest Diagnostic</span>
                    </div>

                    {metricsToCompare.map((m, idx) => {
                      const oldVal = m.isInput ? older.inputs[m.oldKey] : older[m.oldKey];
                      const newVal = m.isInput ? latest.inputs[m.newKey] : latest[m.newKey];
                      const trend = getTrend(oldVal, newVal, m.rev);

                      return (
                        <div
                          key={idx}
                          className={`grid grid-cols-4 items-center py-3.5 px-3 rounded-2xl text-xs font-bold border ${
                            darkMode ? "bg-gray-900/40 border-gray-855" : "bg-white border-gray-150"
                          }`}
                        >
                          <span className={darkMode ? "text-gray-300" : "text-gray-700"}>{m.label}</span>
                          <span className="text-center font-black">
                            {oldVal}
                            <span className="text-[9px] font-normal opacity-60">{m.suffix}</span>
                          </span>
                          <span className="text-center flex justify-center">
                            <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black border uppercase tracking-wide ${trend.color}`}>
                              {trend.icon}
                            </span>
                          </span>
                          <span className="text-center font-black">
                            {newVal}
                            <span className="text-[9px] font-normal opacity-60">{m.suffix}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default HistoryList;
