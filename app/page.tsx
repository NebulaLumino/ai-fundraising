"use client";

import { useState } from "react";

export default function FundraisingPage() {
  const [form, setForm] = useState({ campaignGoal: "", donorSegments: "", history: "", channelMix: "", timeline: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleGenerate = async () => {
    if (!form.campaignGoal.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">💰</span>
            <h1 className="text-3xl font-bold text-white">AI Fundraising Campaign Optimizer</h1>
          </div>
          <p className="text-gray-400 text-lg">Optimize ask amounts, email sequences, channel mix, and timing for maximum campaign ROI.</p>
        </div>

        <div className="bg-gray-900/60 border border-violet-900/40 rounded-2xl p-8 mb-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-violet-400 mb-2">Campaign Goal *</label>
            <textarea value={form.campaignGoal} onChange={handleChange("campaignGoal")} placeholder="e.g., Raise $50,000 for after-school programs targeting lapsed donors and monthly givers in Q2" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y min-h-[100px]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Donor Segments</label>
            <input value={form.donorSegments} onChange={handleChange("donorSegments")} placeholder="e.g., Monthly givers, major donors ($1K+), lapsed donors (12+ months), mid-tier donors" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Historical Data</label>
            <textarea value={form.history} onChange={handleChange("history")} placeholder="Past campaign results, average gift size, open rates, donor retention rates..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y min-h-[80px]" />
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Channel Mix</label>
              <input value={form.channelMix} onChange={handleChange("channelMix")} placeholder="e.g., Email 60%, social 25%, events 15%" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Campaign Timeline</label>
              <input value={form.timeline} onChange={handleChange("timeline")} placeholder="e.g., 6 weeks, launch April 15" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
          </div>
          <button onClick={handleGenerate} disabled={loading || !form.campaignGoal.trim()} className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-lg">
            {loading ? "Optimizing Campaign..." : "Optimize Fundraising Campaign"}
          </button>
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3">{error}</p>}
        </div>

        {result && result.campaignPlan && (
          <div className="space-y-6">
            {/* Optimal Ask Amounts */}
            {result.campaignPlan && (result.campaignPlan as Record<string, unknown>).optimalAskAmounts && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Optimal Ask Amounts by Segment</h2>
                <div className="space-y-3">
                  {Object.entries((result.campaignPlan as Record<string, Record<string, string>>).optimalAskAmounts).map(([segment, data]) => (
                    <div key={segment} className="bg-gray-800/60 rounded-xl px-4 py-3">
                      <div className="text-sm font-semibold text-violet-400 mb-1 capitalize">{segment.replace(/([A-Z])/g, " $1").trim()}</div>
                      <div className="text-gray-300 text-sm">{typeof data === "string" ? data : ""}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Email Sequences */}
            {result.campaignPlan && (result.campaignPlan as Record<string, unknown>).emailSequences && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">AI Email Sequences</h2>
                {Object.entries((result.campaignPlan as Record<string, Record<string, unknown>>).emailSequences).map(([phase, emails]) => (
                  <div key={phase} className="mb-5">
                    <h3 className="text-sm font-bold text-violet-400 mb-2 uppercase">{phase.replace(/([A-Z])/g, " $1").trim()}</h3>
                    <div className="space-y-2">
                      {(emails as Array<{subject?: string; description?: string}>)?.map((email, i) => (
                        <div key={i} className="bg-gray-800/40 rounded-lg px-4 py-3">
                          <div className="text-white text-sm font-medium">{email.subject || email.description || JSON.stringify(email)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* A/B Subject Lines */}
            {result.campaignPlan && (result.campaignPlan as Record<string, unknown>).abSubjectLines && (
              <div className="bg-gray-900/60 border border-blue-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-blue-400 mb-4">A/B Subject Line Pairs</h2>
                <div className="space-y-3">
                  {((result.campaignPlan as Record<string, string[]>).abSubjectLines || []).map((pair, i) => (
                    <div key={i} className="bg-gray-800/60 rounded-xl px-4 py-3 flex gap-3">
                      <span className="text-blue-400 font-bold">A:</span>
                      <span className="text-gray-300 text-sm flex-1">{pair}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Channel Recommendations */}
            {result.campaignPlan && (result.campaignPlan as Record<string, unknown>).channelRecommendations && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Channel Mix Recommendations</h2>
                <div className="space-y-3">
                  {Object.entries((result.campaignPlan as Record<string, string>).channelRecommendations).map(([channel, desc]) => (
                    <div key={channel} className="flex gap-3 text-sm">
                      <span className="text-violet-400 font-bold capitalize w-24">{channel}:</span>
                      <span className="text-gray-300">{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Predicted Conversions */}
            {result.predictedConversions && (
              <div className="bg-gray-900/60 border border-emerald-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-emerald-400 mb-4">Predicted Conversions</h2>
                <div className="space-y-2">
                  {Object.entries(result.predictedConversions as Record<string, string>).map(([channel, rate]) => (
                    <div key={channel} className="flex gap-3 text-sm">
                      <span className="text-gray-400 capitalize w-28">{channel}:</span>
                      <span className="text-emerald-300 font-semibold">{rate}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Post-Campaign KPIs */}
            {result.postCampaignAnalysis && (
              <div className="bg-gray-900/60 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Post-Campaign KPIs</h2>
                <div className="grid md:grid-cols-2 gap-2">
                  {((result.postCampaignAnalysis as Record<string, string[]>).kpis || []).map((kpi, i) => (
                    <div key={i} className="flex gap-2 text-sm text-gray-300"><span className="text-violet-400">▸</span>{kpi}</div>
                  ))}
                </div>
                {(result.postCampaignAnalysis as Record<string, string[]>).optimizationTips && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-yellow-400 mb-2">Real-Time Optimization Tips</h3>
                    {((result.postCampaignAnalysis as Record<string, string[]>).optimizationTips || []).map((tip, i) => (
                      <div key={i} className="flex gap-2 text-sm text-gray-300 mb-1"><span className="text-yellow-400">▸</span>{tip}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
