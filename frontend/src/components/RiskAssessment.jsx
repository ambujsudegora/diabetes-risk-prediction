import React, { useState } from "react";

function RiskAssessment({ darkMode, form, setForm, history, setHistory }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const inputFields = [
    { name: "age", label: "Age", icon: "🗓️", unit: "years", color: "from-purple-500 to-pink-500", min: 1, max: 120 },
    { name: "glucose", label: "Glucose", icon: "🩸", unit: "mg/dL", color: "from-red-500 to-orange-500", min: 0, max: 500 },
    { name: "bloodPressure", label: "Blood Pressure", icon: "💓", unit: "mmHg", color: "from-pink-500 to-rose-500", min: 0, max: 300 },
    { name: "bmi", label: "BMI", icon: "⚖️", unit: "kg/m²", color: "from-blue-500 to-cyan-500", min: 10, max: 80 },
    { name: "insulin", label: "Insulin", icon: "💉", unit: "μU/mL", color: "from-green-500 to-emerald-500", min: 0, max: 1000 },
    { name: "skinThickness", label: "Skin Thickness", icon: "📏", unit: "mm", color: "from-yellow-500 to-amber-500", min: 0, max: 120 },
    { name: "pregnancies", label: "Pregnancies", icon: "🤰", unit: "count", color: "from-indigo-500 to-purple-500", min: 0, max: 20 },
    { name: "pedigree", label: "Pedigree Factor", icon: "🧬", unit: "factor", color: "from-violet-500 to-fuchsia-500", min: 0, max: 3 },
  ];

  const validateForm = () => {
    const newErrors = {};
    inputFields.forEach((field) => {
      const val = Number(form[field.name]);
      if (form[field.name] === "" || isNaN(val)) {
        newErrors[field.name] = `${field.label} is required`;
      } else if (val < field.min || val > field.max) {
        newErrors[field.name] = `Must be ${field.min} - ${field.max}`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const predictRisk = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setResult(null);
    setApiError("");

    const payload = {
      pregnancies: Number(form.pregnancies),
      glucose: Number(form.glucose),
      bloodPressure: Number(form.bloodPressure),
      skinThickness: Number(form.skinThickness),
      insulin: Number(form.insulin),
      bmi: Number(form.bmi),
      pedigree: Number(form.pedigree),
      age: Number(form.age),
    };

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Server error. Check if backend is active.");
      }

      const data = await response.json();
      const resultWithTimestamp = {
        ...data,
        timestamp: new Date().toISOString(),
        inputs: { ...form },
      };

      setTimeout(() => {
        setResult(resultWithTimestamp);
        const newHistory = [resultWithTimestamp, ...history].slice(0, 10);
        setHistory(newHistory);
        localStorage.setItem("diabetesHistory", JSON.stringify(newHistory));
        setLoading(false);
      }, 800);

    } catch (err) {
      console.error(err);
      setApiError(err.message || "Connection refused. Verify FastAPI server is running on port 5000.");
      setLoading(false);
    }
  };

  const exportResults = () => {
    if (!result) return;
    const dataStr = JSON.stringify(result, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diabetes-diagnostic-report-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
  };

  const getRiskDetails = (level) => {
    if (level === "Low Risk") {
      return {
        borderColor: "border-emerald-500/20",
        textColor: "text-emerald-400",
        glowColor: "rgba(16, 185, 129, 0.4)",
        gradient: "from-emerald-500 to-teal-600",
        badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        advice: [
          { icon: "🥗", title: "Maintain Healthy Diet", desc: "Keep fiber high, sugar intake low, and prioritize whole foods." },
          { icon: "🏃", title: "Regular Cardio Activity", desc: "Aim for at least 150 minutes of brisk walking or cycling per week." },
          { icon: "🩺", title: "Annual Screenings", desc: "Ensure checks of fasting blood sugar during yearly routine consults." },
        ]
      };
    }
    if (level === "Medium Risk") {
      return {
        borderColor: "border-amber-500/20",
        textColor: "text-amber-400",
        glowColor: "rgba(245, 158, 11, 0.4)",
        gradient: "from-amber-500 to-orange-600",
        badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        advice: [
          { icon: "📉", title: "Modify Simple Carbs", desc: "Cut juices, refined flour, and processed sweets from daily food plans." },
          { icon: "🚴", title: "Interval Workouts", desc: "Incorporate regular high-intensity cardio or load resistance exercises." },
          { icon: "🩸", title: "Monitor Glucoses", desc: "Perform periodic self-tests using a home glucose monitor." },
        ]
      };
    }
    return {
      borderColor: "border-red-500/20",
      textColor: "text-red-400",
      glowColor: "rgba(239, 68, 68, 0.4)",
      gradient: "from-red-500 to-rose-600",
      badge: "bg-red-500/10 text-red-400 border-red-500/20",
      advice: [
        { icon: "🚨", title: "Schedule MD Visit", desc: "Consult a qualified healthcare physician or specialist immediately." },
        { icon: "🧪", title: "Request HbA1c Test", desc: "Verify average sugar exposure with a formal clinical blood draw." },
        { icon: "🥦", title: "Work with a CDE", desc: "Seek guidance from a Certified Diabetes Educator for meal scheduling." },
      ]
    };
  };

  const riskDetails = result ? getRiskDetails(result.risk_level) : null;

  return (
    <div className="space-y-12">
      <div
        className={`rounded-3xl p-8 border ${
          darkMode
            ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.15)]"
            : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        }`}
      >
        <h2 className={`text-2xl font-extrabold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}>
          Patient Diagnostic Profiler
        </h2>

        <form onSubmit={predictRisk} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {inputFields.map((field) => (
              <div key={field.name} className="relative group">
                <div
                  className={`absolute -inset-0.5 bg-gradient-to-r ${field.color} rounded-2xl opacity-0 group-focus-within:opacity-100 group-hover:opacity-40 blur transition-all duration-300`}
                />
                <div
                  className={`relative rounded-2xl overflow-hidden transition-all ${
                    darkMode ? "bg-gray-950 border-gray-850" : "bg-white border-gray-150"
                  } border`}
                >
                  <div className={`px-4 py-2.5 bg-gradient-to-r ${field.color} flex justify-between items-center`}>
                    <div className="flex items-center gap-2">
                      <span className="text-white text-sm">{field.icon}</span>
                      <span className="text-white text-[10px] font-black uppercase tracking-wider">
                        {field.label}
                      </span>
                    </div>
                    <span className="text-white/60 text-[9px] font-bold uppercase">{field.unit}</span>
                  </div>
                  <div className="p-4">
                    <input
                      name={field.name}
                      type="number"
                      step="any"
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder="0"
                      className={`w-full text-2xl font-black bg-transparent outline-none transition-all ${
                        darkMode ? "text-white placeholder-gray-800" : "text-gray-900 placeholder-gray-200"
                      }`}
                    />
                    {errors[field.name] && (
                      <p className="mt-1.5 text-[10px] text-rose-500 font-bold tracking-wide animate-pulse">
                        ⚠️ {errors[field.name]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 h-16 rounded-2xl font-extrabold text-base transition-all duration-300 relative overflow-hidden ${
                loading
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700/30"
                  : "bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 text-white shadow-[0_4px_20px_rgba(168,85,247,0.35)] hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(168,85,247,0.5)] active:translate-y-0 active:scale-100"
              }`}
            >
              {!loading && (
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.15)_50%,transparent_100%)] w-[200%] h-full -skew-x-12 -translate-x-[150%] animate-shimmer pointer-events-none" />
              )}
              
              <div className="flex items-center justify-center gap-3">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                    Running Inference Pipeline...
                  </>
                ) : (
                  <>
                    <span>⚕️</span> Compute Risk Analysis
                  </>
                )}
              </div>
            </button>

            {result && (
              <button
                type="button"
                onClick={exportResults}
                className={`px-8 h-16 rounded-2xl font-bold border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 ${
                  darkMode
                    ? "bg-gray-850 hover:bg-gray-800 text-white border-gray-750"
                    : "bg-gray-100 text-gray-900 border-gray-200"
                }`}
              >
                Export JSON Report
              </button>
            )}
          </div>
        </form>

        {apiError && (
          <div className="mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
            ⚠️ Connection Error: {apiError}
          </div>
        )}
      </div>

      {result && riskDetails && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          <div
            className={`lg:col-span-1 rounded-3xl p-8 border ${riskDetails.borderColor} ${
              darkMode ? "bg-gray-900/40 backdrop-blur-xl" : "bg-white/80"
            } text-center flex flex-col justify-center items-center shadow-xl relative overflow-hidden`}
          >
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                background: `radial-gradient(circle at center, ${riskDetails.glowColor}, transparent 70%)`,
              }}
            />

            <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border tracking-wider mb-6 ${riskDetails.badge}`}>
              {result.risk_level}
            </span>

            <div className="relative w-48 h-48 mb-6">
              <svg width="192" height="192" viewBox="0 0 192 192" className="transform -rotate-90">
                <circle cx="96" cy="96" r="82" stroke={darkMode ? "#13131a" : "#f1f1f5"} strokeWidth="12" fill="none" />
                <circle
                  cx="96"
                  cy="96"
                  r="82"
                  stroke={`url(#riskGrad)`}
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 82}
                  strokeDashoffset={2 * Math.PI * 82 * (1 - result.risk_percentage / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                  style={{
                    filter: `drop-shadow(0 0 8px ${riskDetails.glowColor})`,
                  }}
                />
                <defs>
                  <linearGradient id="riskGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#f43f5e" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-black tracking-tight ${darkMode ? "text-white" : "text-gray-900"}`}>
                  {result.risk_percentage}%
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mt-1">Probability</span>
              </div>
            </div>

            <p className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"} mt-2`}>
              Validation Confidence: <span className="font-extrabold text-purple-400">{result.confidence}%</span>
            </p>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div
              className={`rounded-3xl p-6 border ${
                darkMode ? "bg-gray-900/40 border-gray-800/80" : "bg-white border-gray-200"
              } shadow-xl`}
            >
              <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                📊 Cohort Deviation Analysis
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-500/10 text-[9px] font-black uppercase tracking-wider text-gray-400 pb-2">
                      <th className="py-2.5 px-2">Diagnostic Metric</th>
                      <th className="py-2.5 px-2 text-center">Your Value</th>
                      <th className="py-2.5 px-2 text-center">Healthy Median</th>
                      <th className="py-2.5 px-2 text-center">Diabetic Median</th>
                      <th className="py-2.5 px-2 text-center">Healthy Deviation</th>
                      <th className="py-2.5 px-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? "divide-gray-800" : "divide-gray-100"}`}>
                    {Object.entries(result.individual_factors).map(([key, f]) => {
                      const labels = {
                        pregnancies: "Pregnancies",
                        glucose: "Glucose level",
                        bloodPressure: "Blood Pressure",
                        skinThickness: "Skin Thickness",
                        insulin: "Serum Insulin",
                        bmi: "BMI",
                        pedigree: "Pedigree Factor",
                        age: "Age"
                      };

                      const statusColors = {
                        High: "text-red-400 bg-red-500/10 border-red-500/20",
                        Elevated: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                        Normal: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                      };

                      const isPositiveDeviation = f.diff_healthy_percentage > 0;

                      return (
                        <tr key={key} className="hover:bg-gray-500/5 transition-colors">
                          <td className={`py-3.5 px-2 font-bold ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                            {labels[key]}
                          </td>
                          <td className={`py-3.5 px-2 text-center font-black ${darkMode ? "text-white" : "text-gray-900"}`}>
                            {f.value}
                          </td>
                          <td className="py-3.5 px-2 text-center text-gray-500">{f.healthy_median}</td>
                          <td className="py-3.5 px-2 text-center text-gray-500">{f.diabetic_median}</td>
                          <td className={`py-3.5 px-2 text-center font-mono font-black ${isPositiveDeviation ? "text-orange-400" : "text-emerald-400"}`}>
                            {isPositiveDeviation ? `+${f.diff_healthy_percentage}%` : `${f.diff_healthy_percentage}%`}
                          </td>
                          <td className="py-3.5 px-2 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black border uppercase tracking-wider ${statusColors[f.status]}`}>
                              {f.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div
              className={`rounded-3xl p-6 border ${
                darkMode ? "bg-gray-900/40 border-gray-800/80" : "bg-white border-gray-200"
              } shadow-xl`}
            >
              <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                📋 Actionable Preventive Advice
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {riskDetails.advice.map((adv, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border ${
                      darkMode ? "bg-gray-950 border-gray-850" : "bg-gray-50 border-gray-100"
                    } flex flex-col items-center text-center`}
                  >
                    <span className="text-3xl mb-2.5">{adv.icon}</span>
                    <h4 className={`font-extrabold text-xs mb-1.5 ${darkMode ? "text-white" : "text-gray-900"}`}>
                      {adv.title}
                    </h4>
                    <p className={`text-[10px] leading-relaxed ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                      {adv.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RiskAssessment;
