import React, { useState } from "react";

function BmiTool({ darkMode, setForm }) {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateBMI = (e) => {
    e.preventDefault();
    setResult(null);
    setError("");

    const w = Number(weight);
    const hCm = Number(height);

    if (!w || !hCm) {
      setError("Weight and Height inputs are required.");
      return;
    }

    if (w < 20 || w > 300) {
      setError("Weight must be between 20 kg and 300 kg.");
      return;
    }

    if (hCm < 80 || hCm > 250) {
      setError("Height must be between 80 cm and 250 cm.");
      return;
    }

    const hM = hCm / 100;
    const bmiVal = (w / (hM * hM)).toFixed(1);

    let category = "";
    let color = "";
    let bgGradient = "";
    let rangePct = 0;

    if (bmiVal < 18.5) {
      category = "Underweight";
      color = "text-blue-400";
      bgGradient = "from-blue-500 to-cyan-500 shadow-[0_0_20px_rgba(59,130,246,0.35)]";
    } else if (bmiVal < 25) {
      category = "Normal Weight";
      color = "text-emerald-400";
      bgGradient = "from-emerald-500 to-teal-500 shadow-[0_0_20px_rgba(16,185,129,0.35)]";
    } else if (bmiVal < 30) {
      category = "Overweight";
      color = "text-amber-400";
      bgGradient = "from-amber-500 to-orange-500 shadow-[0_0_20px_rgba(245,158,11,0.35)]";
    } else {
      category = "Obese";
      color = "text-rose-500";
      bgGradient = "from-red-500 to-rose-600 shadow-[0_0_20px_rgba(239,68,68,0.35)]";
    }

    rangePct = Math.max(0, Math.min(100, ((Number(bmiVal) - 15) / (40 - 15)) * 100));

    setResult({ bmi: bmiVal, category, color, bgGradient, rangePct });

    if (setForm) {
      setForm((prev) => ({ ...prev, bmi: bmiVal }));
    }
  };

  return (
    <div className="space-y-12">
      <div
        className={`rounded-3xl p-8 border ${
          darkMode
            ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-2xl"
            : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        }`}
      >
        <h2
          className={`text-2xl font-extrabold mb-6 flex items-center gap-2.5 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          <span>⚖️</span> Body Mass Index (BMI) Calculator
        </h2>
        
        <form onSubmit={calculateBMI} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl opacity-0 group-focus-within:opacity-100 group-hover:opacity-40 blur transition-all duration-300" />
            <div className={`relative p-4 rounded-2xl border ${darkMode ? "bg-gray-950 border-gray-800" : "bg-white border-gray-200"}`}>
              <label className={`block text-[10px] font-black uppercase tracking-wider mb-1 ${darkMode ? "text-purple-400" : "text-purple-600"}`}>
                Weight (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className={`w-full text-2xl font-black bg-transparent outline-none ${darkMode ? "text-white placeholder-gray-805" : "text-gray-900 placeholder-gray-200"}`}
                placeholder="70"
              />
            </div>
          </div>

          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl opacity-0 group-focus-within:opacity-100 group-hover:opacity-40 blur transition-all duration-300" />
            <div className={`relative p-4 rounded-2xl border ${darkMode ? "bg-gray-955 border-gray-800" : "bg-white border-gray-202"}`}>
              <label className={`block text-[10px] font-black uppercase tracking-wider mb-1 ${darkMode ? "text-purple-400" : "text-purple-600"}`}>
                Height (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className={`w-full text-2xl font-black bg-transparent outline-none ${darkMode ? "text-white placeholder-gray-805" : "text-gray-900 placeholder-gray-200"}`}
                placeholder="175"
              />
            </div>
          </div>

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              className="w-full py-4 rounded-2xl font-extrabold text-white bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 hover:scale-[1.005] hover:shadow-xl active:scale-100 transition-all duration-300 shadow-[0_4px_20px_rgba(168,85,247,0.3)]"
            >
              Calculate BMI & Sync Parameter
            </button>
          </div>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="space-y-4">
              <span className={`block text-[10px] font-black uppercase tracking-wider ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                ⚖️ BMI Clinical Gauge Spectrum [15 - 40]
              </span>
              
              <div className="relative pt-6">
                <div
                  className="absolute top-0 flex flex-col items-center -translate-x-1/2 transition-all duration-1000 ease-out"
                  style={{ left: `${result.rangePct}%` }}
                >
                  <span className={`text-xs font-black px-2 py-0.5 rounded-md ${darkMode ? "bg-purple-500 text-white" : "bg-purple-650 text-white"}`}>
                    {result.bmi}
                  </span>
                  <div className={`w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] ${darkMode ? "border-t-purple-500" : "border-t-purple-600"} mt-0.5`} />
                </div>

                <div className="w-full h-4 rounded-full flex overflow-hidden border border-gray-500/10 shadow-inner">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500" style={{ width: "14%" }} title="Underweight (< 18.5)" />
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: "26%" }} title="Normal (18.5 - 25.0)" />
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-500" style={{ width: "20%" }} title="Overweight (25.0 - 30.0)" />
                  <div className="h-full bg-gradient-to-r from-amber-500 to-rose-600" style={{ width: "40%" }} title="Obese (>= 30.0)" />
                </div>

                <div className="flex justify-between text-[9px] font-black text-gray-500 mt-2 px-1">
                  <span>15.0</span>
                  <span>18.5</span>
                  <span>25.0</span>
                  <span>30.0</span>
                  <span>40.0+</span>
                </div>
              </div>
            </div>

            <div
              className={`rounded-2xl p-6 text-center text-white font-bold shadow-xl bg-gradient-to-r ${result.bgGradient}`}
            >
              <p className="text-xs tracking-wide uppercase opacity-85">Calculated BMI Value</p>
              <p className="text-5xl font-black my-2">{result.bmi}</p>
              <p className="text-lg font-black">{result.category}</p>
              <p className="text-[10px] font-medium mt-1.5 opacity-80 leading-relaxed">
                Metric synced. The Risk Analysis tab now displays BMI = {result.bmi} kg/m² for inference evaluation.
              </p>
            </div>
          </div>
        )}
      </div>

      <div
        className={`rounded-3xl p-8 border ${
          darkMode
            ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-2xl"
            : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        }`}
      >
        <h3
          className={`text-xl font-bold mb-5 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          📌 BMI Reference Standards
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { cat: "Underweight", range: "< 18.5", bg: "border-blue-500/10 text-blue-400 bg-blue-500/5" },
            { cat: "Normal Weight", range: "18.5 - 24.9", bg: "border-emerald-500/10 text-emerald-400 bg-emerald-500/5" },
            { cat: "Overweight", range: "25.0 - 29.9", bg: "border-amber-500/10 text-amber-400 bg-amber-500/5" },
            { cat: "Obese Category", range: "≥ 30.0", bg: "border-rose-500/10 text-rose-400 bg-rose-500/5" },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border ${item.bg} text-center`}
            >
              <p className="font-bold text-xs">{item.cat}</p>
              <p className="text-xl font-black mt-1.5">{item.range}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BmiTool;
