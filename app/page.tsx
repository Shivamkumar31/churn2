"use client";

import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Activity, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface PredictionResult {
  churn_prediction: boolean;
  churn_probability: number;
  model_used: string;
}

interface ModelComparison {
  [key: string]: {
    Accuracy: number;
    Precision: number;
    Recall: number;
    F1: number;
    "ROC-AUC": number;
  };
}

const defaultForm = {
  gender: "Male",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 12,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "No",
  StreamingMovies: "No",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 70,
  TotalCharges: 840,
};

const yesNo = ["Yes", "No"];

export default function Home() {
  const [form, setForm] = useState(defaultForm);
  const [predicting, setPredicting] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [comparison, setComparison] = useState<ModelComparison | null>(null);
  const [bestModel, setBestModel] = useState("");
  const [loadingInfo, setLoadingInfo] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/model-info`)
      .then((res) => res.json())
      .then((data) => {
        setComparison(data.comparison);
        setBestModel(data.best_model);
      })
      .catch(() => {})
      .finally(() => setLoadingInfo(false));
  }, []);

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePredict = async () => {
    setPredicting(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } catch {
      setResult(null);
    } finally {
      setPredicting(false);
    }
  };

  const chartData = comparison
    ? Object.entries(comparison).map(([name, metrics]) => ({
        name,
        Accuracy: +metrics.Accuracy.toFixed(3),
        Precision: +metrics.Precision.toFixed(3),
        Recall: +metrics.Recall.toFixed(3),
        F1: +metrics.F1.toFixed(3),
        "ROC-AUC": +metrics["ROC-AUC"].toFixed(3),
      }))
    : [];

  const selectField = (label: string, field: keyof typeof defaultForm, options: string[]) => (
    <div className="space-y-1">
      <label className="text-xs text-slate-500">{label}</label>
      <select
        value={form[field] as string}
        onChange={(e) => updateField(field, e.target.value)}
        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">

        <div className="flex items-center gap-3">
          <div className="bg-slate-900 rounded-xl p-2.5">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
              Customer Churn Predictor
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              Logistic Regression · Random Forest · XGBoost — trained on Telco Customer Churn
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="font-medium text-slate-900 text-sm">Customer Details</h2>

            <div className="grid grid-cols-2 gap-3">
              {selectField("Gender", "gender", ["Male", "Female"])}
              {selectField("Senior Citizen", "SeniorCitizen" as any, ["0", "1"])}
              {selectField("Partner", "Partner", yesNo)}
              {selectField("Dependents", "Dependents", yesNo)}

              <div className="space-y-1">
                <label className="text-xs text-slate-500">Tenure (months)</label>
                <input
                  type="number"
                  value={form.tenure}
                  onChange={(e) => updateField("tenure", +e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {selectField("Phone Service", "PhoneService", yesNo)}
              {selectField("Multiple Lines", "MultipleLines", ["Yes", "No", "No phone service"])}
              {selectField("Internet Service", "InternetService", ["DSL", "Fiber optic", "No"])}
              {selectField("Online Security", "OnlineSecurity", ["Yes", "No", "No internet service"])}
              {selectField("Online Backup", "OnlineBackup", ["Yes", "No", "No internet service"])}
              {selectField("Device Protection", "DeviceProtection", ["Yes", "No", "No internet service"])}
              {selectField("Tech Support", "TechSupport", ["Yes", "No", "No internet service"])}
              {selectField("Streaming TV", "StreamingTV", ["Yes", "No", "No internet service"])}
              {selectField("Streaming Movies", "StreamingMovies", ["Yes", "No", "No internet service"])}
              {selectField("Contract", "Contract", ["Month-to-month", "One year", "Two year"])}
              {selectField("Paperless Billing", "PaperlessBilling", yesNo)}
              {selectField("Payment Method", "PaymentMethod", [
                "Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"
              ])}

              <div className="space-y-1">
                <label className="text-xs text-slate-500">Monthly Charges ($)</label>
                <input
                  type="number"
                  value={form.MonthlyCharges}
                  onChange={(e) => updateField("MonthlyCharges", +e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Total Charges ($)</label>
                <input
                  type="number"
                  value={form.TotalCharges}
                  onChange={(e) => updateField("TotalCharges", +e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <button
              onClick={handlePredict}
              disabled={predicting}
              className="w-full bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg disabled:opacity-40 hover:bg-slate-800 transition-colors"
            >
              {predicting ? "Predicting..." : "Predict Churn"}
            </button>
          </div>

          <div className="space-y-6">

            {result && (
              <div className={`rounded-2xl border p-6 shadow-sm ${
                result.churn_prediction
                  ? "bg-red-50 border-red-200"
                  : "bg-emerald-50 border-emerald-200"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {result.churn_prediction ? (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                  <h2 className={`font-semibold text-sm ${
                    result.churn_prediction ? "text-red-700" : "text-emerald-700"
                  }`}>
                    {result.churn_prediction ? "Likely to Churn" : "Likely to Stay"}
                  </h2>
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {(result.churn_probability * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  churn probability · predicted by {result.model_used}
                </p>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-slate-900" />
                <h2 className="font-medium text-slate-900 text-sm">Model Comparison</h2>
              </div>
              {bestModel && (
                <p className="text-xs text-slate-500 mb-4">
                  Best performing: <span className="font-medium text-slate-700">{bestModel}</span> (by ROC-AUC)
                </p>
              )}

              {loadingInfo ? (
                <p className="text-sm text-slate-400">Loading model metrics...</p>
              ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Accuracy" fill="#0f172a" />
                    <Bar dataKey="Precision" fill="#475569" />
                    <Bar dataKey="Recall" fill="#94a3b8" />
                    <Bar dataKey="F1" fill="#cbd5e1" />
                    <Bar dataKey="ROC-AUC" fill="#38bdf8" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-400">No comparison data available.</p>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 pt-2">
          Built with scikit-learn · XGBoost · FastAPI · Next.js
        </p>
      </div>
    </main>
  );
}
