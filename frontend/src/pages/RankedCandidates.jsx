import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { RefreshCw, Download, Eye } from "lucide-react";
import { runMatching, fetchMatchesForJob } from "../redux/slices/matchSlice";
import MatchScoreBadge from "../components/MatchScoreBadge";
import Card from "../components/Card";
import ResumeViewer from "../components/ResumeViewer";

const SCORE_TILES = [
  { label: "Semantic Fit", field: "semanticSimilarity" },
  { label: "Skill Match", field: "skillMatchScore" },
  { label: "Experience Fit", field: "experienceMatchScore" },
];

export default function RankedCandidates() {
  const { jobId } = useParams();
  const dispatch = useDispatch();
  const { rankedCandidates, loading } = useSelector((state) => state.match);
  const [viewing, setViewing] = useState(null); // { id, title, fileName } while the viewer is open

  useEffect(() => {
    dispatch(fetchMatchesForJob({ jobId, params: { page: 1, limit: 20 } }));
  }, [dispatch, jobId]);

  const handleExport = () => {
    const rows = rankedCandidates.map((m) =>
      [m.candidate?.user?.name, m.candidate?.user?.email, m.finalMatchPercentage, `"${(m.matchedSkills || []).join("; ")}"`].join(",")
    );
    const csv = ["Candidate,Email,Match %,Matched Skills", ...rows].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `ranked-candidates-${jobId}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Ranked Candidates</h1>
          <p className="text-gray-500 text-sm">Ranked by Sentence-BERT semantic similarity + skill/experience/education fit.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium">
            <Download size={16} /> Export CSV
          </button>
          <button
            onClick={() => dispatch(runMatching(jobId))}
            disabled={loading}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> {loading ? "Matching..." : "Run AI Matching"}
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {rankedCandidates.length === 0 && (
          <p className="text-sm text-gray-500">No matches yet. Click "Run AI Matching" to score all parsed resumes against this job.</p>
        )}

        {rankedCandidates.map((m, idx) => (
          <Card key={m._id}>
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-50 text-primary-600 dark:bg-primary-950 flex items-center justify-center font-bold text-sm">
                  #{m.rank || idx + 1}
                </div>
                <div>
                  <p className="font-semibold">{m.candidate?.user?.name}</p>
                  <p className="text-xs text-gray-500">{m.candidate?.user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MatchScoreBadge score={m.finalMatchPercentage} />
                {m.resume?._id && (
                  <button
                    onClick={() =>
                      setViewing({
                        id: m.resume._id,
                        title: `${m.candidate?.user?.name || "Candidate"} · ${m.resume.originalFileName}`,
                        fileName: m.resume.originalFileName,
                      })
                    }
                    title="Open the resume this candidate uploaded"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <Eye size={14} /> View resume
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 text-center text-xs">
              {SCORE_TILES.map(({ label, field }) => (
                <div key={field} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <p className="text-gray-500">{label}</p>
                  <p className="font-semibold">{Math.round((m[field] || 0) * 100)}%</p>
                </div>
              ))}
            </div>

            {m.matchedSkills?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.matchedSkills.map((s) => (
                  <span key={s} className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">{s}</span>
                ))}
              </div>
            )}

            {m.insights && <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 italic">"{m.insights}"</p>}
          </Card>
        ))}
      </div>

      <ResumeViewer resume={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}