import React from "react";

function ModelDashboard({ darkMode, metrics, featureImportances }) {
  const defaultMetrics = {
    "Logistic Regression": { Accuracy: 0.7727, Precision: 0.7250, Recall: 0.5800, "F1-Score": 0.6444, "ROC-AUC": 0.8384 },
    "Support Vector Machine": { Accuracy: 0.7662, Precision: 0.7222, Recall: 0.5200, "F1-Score": 0.6047, "ROC-AUC": 0.8146 },
    "Random Forest (Tuned)": { Accuracy: 0.7857, Precision: 0.7500, Recall: 0.5741, "F1-Score": 0.6408, "ROC-AUC": 0.8423 },
    "XGBoost (Tuned)": { Accuracy: 0.8052, Precision: 0.7750, Recall: 0.6200, "F1-Score": 0.6889, "ROC-AUC": 0.8645 },
  };

  const defaultImportances = {
    glucose: 0.325,
    bmi: 0.218,
    age: 0.154,
    pedigree: 0.115,
    pregnancies: 0.082,
    bloodPressure: 0.061,
    insulin: 0.035,
    skinThickness: 0.010,
  };

  const finalMetrics = metrics && Object.keys(metrics).length > 0 ? metrics : defaultMetrics;
  const finalImportances = featureImportances && Object.keys(featureImportances).length > 0 ? featureImportances : defaultImportances;

  const sortedImportances = Object.entries(finalImportances).sort((a, b) => b[1] - a[1]);
  const maxImportance = Math.max(...Object.values(finalImportances));

  const models = Object.keys(finalMetrics);
  const metricKeys = ["Accuracy", "Precision", "Recall", "F1-Score"];

  return (
    <div className="space-y-12">
      <div
        className={`rounded-3xl p-8 border ${
          darkMode
            ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-2xl"
            : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        }`}
      >
        <div className="mb-6">
          <h2
            className={`text-2xl font-extrabold flex items-center gap-2 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            <span>🎯</span> Model Benchmark Profiles
          </h2>
          <p className={`text-xs mt-1.5 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Cross-evaluated validation statistics of trained pipeline classification models on holdout datasets.
          </p>
        </div>

        <div className="overflow-x-auto mb-8 border border-gray-500/10 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b ${
                  darkMode ? "bg-gray-950/60 border-gray-800 text-gray-400" : "bg-gray-50/50 border-gray-200 text-gray-500"
                } text-[10px] font-black uppercase tracking-wider`}
              >
                <th className="py-4 px-5">Classifier Architecture</th>
                {metricKeys.map((key) => (
                  <th key={key} className="py-4 px-5 text-center">{key}</th>
                ))}
              </tr>
            </thead>
            <tbody
              className={`text-xs divide-y ${
                darkMode ? "divide-gray-800 text-gray-300" : "divide-gray-150 text-gray-700"
              }`}
            >
              {models.map((modelName) => {
                const vals = finalMetrics[modelName];
                const isTuned = modelName.includes("(Tuned)");
                return (
                  <tr key={modelName} className="hover:bg-gray-500/5 transition-colors">
                    <td className="py-4 px-5 font-bold flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                      {modelName}
                      {isTuned && (
                        <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-purple-500/15 text-purple-400 border border-purple-500/25">
                          Hyperparameter Optimized
                        </span>
                      )}
                    </td>
                    {metricKeys.map((key) => (
                      <td key={key} className="py-4 px-5 text-center font-mono font-black">
                        {(vals[key] * 100).toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <h3 className={`text-xs font-black uppercase tracking-widest ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            📊 F1-Score Metric Comparison (Model Optimization Baseline)
          </h3>
          <div className="space-y-4">
            {models.map((modelName, idx) => {
              const f1 = finalMetrics[modelName]["F1-Score"];
              const pct = (f1 * 100).toFixed(1);
              const gradients = [
                "from-violet-500 to-indigo-500",
                "from-blue-500 to-cyan-500",
                "from-pink-500 to-rose-500",
                "from-fuchsia-500 to-pink-500",
              ];
              const grad = gradients[idx % gradients.length];

              return (
                <div key={modelName} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className={darkMode ? "text-gray-300" : "text-gray-700"}>{modelName}</span>
                    <span className={darkMode ? "text-purple-400" : "text-purple-600"}>{pct}% F1</span>
                  </div>
                  <div className={`w-full h-4 rounded-full overflow-hidden p-[2px] ${darkMode ? "bg-gray-950 border border-gray-850" : "bg-gray-100"}`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${grad} transition-all duration-1000`}
                      style={{ width: `${f1 * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={`rounded-3xl p-8 border ${
          darkMode
            ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 shadow-2xl"
            : "bg-white/70 backdrop-blur-xl border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        }`}
      >
        <div className="mb-6">
          <h2
            className={`text-2xl font-extrabold flex items-center gap-2 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            <span>📊</span> Feature Importance Profile
          </h2>
          <p className={`text-xs mt-1.5 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Calculated via Permutation Importance on the validation cohort. Shows how much F1 validation score degrades when values are randomized.
          </p>
        </div>

        <div className="space-y-5">
          {sortedImportances.map(([key, value], idx) => {
            const labelMap = {
              pregnancies: "Pregnancies",
              glucose: "Glucose level",
              bloodPressure: "Blood Pressure",
              skinThickness: "Skin Thickness",
              insulin: "Serum Insulin",
              bmi: "Body Mass Index (BMI)",
              pedigree: "Diabetes Pedigree factor",
              age: "Age",
            };
            const ratio = maxImportance > 0 ? value / maxImportance : 0;
            const percentage = Math.max(3, Math.round(ratio * 100));

            return (
              <div key={key} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <span className={`w-full sm:w-48 text-xs font-black tracking-wide ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="inline-block w-5 font-mono text-[10px] text-gray-500">{idx + 1}.</span>
                  {labelMap[key] || key}
                </span>
                <div className="flex-1 flex items-center gap-4">
                  <div className={`flex-1 h-5 rounded-lg overflow-hidden p-[1px] ${darkMode ? "bg-gray-950 border border-gray-850" : "bg-gray-100"}`}>
                    <div
                      className="h-full rounded-lg bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 opacity-90 transition-all duration-1000 shadow-md"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-14 text-right text-xs font-mono font-black text-purple-400">
                    {value.toFixed(3)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ModelDashboard;
