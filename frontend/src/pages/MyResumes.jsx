import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, FileText, Eye } from "lucide-react";
import { fetchMyResumes, deleteResume } from "../redux/slices/resumeSlice";
import Card from "../components/Card";
import StatusBadge from "../components/StatusBadge";
import ResumeViewer from "../components/ResumeViewer";

export default function MyResumes() {
  const dispatch = useDispatch();
  const { list } = useSelector((state) => state.resume);
  const [viewing, setViewing] = useState(null); // { id, title, fileName } while the viewer is open

  useEffect(() => { dispatch(fetchMyResumes()); }, [dispatch]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Resumes</h1>

      <div className="grid gap-4">
        {list.length === 0 && <p className="text-gray-500 text-sm">You haven't uploaded any resumes yet.</p>}

        {list.map((resume) => (
          <Card key={resume._id}>
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-3 rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="font-medium">{resume.originalFileName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p>
                  <div className="mt-2"><StatusBadge status={resume.status} /></div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setViewing({ id: resume._id, title: resume.originalFileName, fileName: resume.originalFileName })}
                  title="View the file you uploaded"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Eye size={14} /> View
                </button>
                <button
                  onClick={() => dispatch(deleteResume(resume._id))}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            {resume.parsedData?.skills?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {resume.parsedData.skills.slice(0, 10).map((skill) => (
                  <span key={skill} className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">{skill}</span>
                ))}
              </div>
            )}

            {resume.parsedData?.summary && (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{resume.parsedData.summary}</p>
            )}

            {resume.status === "failed" && resume.parsingError && (
              <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">⚠ Parsing failed: {resume.parsingError}</p>
            )}
          </Card>
        ))}
      </div>

      <ResumeViewer resume={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}